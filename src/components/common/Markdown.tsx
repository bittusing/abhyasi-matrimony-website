import type { ReactNode } from 'react'

/**
 * Shows the simple Markdown the admin panel writes for policy pages: ## headings, ### sub-headings,
 * "- " and "1. " lists, **bold** and [links](https://…); email addresses become mail links.
 * Builds elements, never HTML, so nothing in the text can run as code.
 */

type Block =
  | { kind: 'h1' | 'h2' | 'h3' | 'p'; text: string }
  | { kind: 'ul' | 'ol'; items: string[] }

const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i
const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g

function parse(source: string): Block[] {
  const blocks: Block[] = []
  let paragraph: string[] = []
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: 'p', text: paragraph.join(' ') })
    paragraph = []
  }
  for (const raw of source.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim()
    const heading = /^(#{1,3})\s+(.*)$/.exec(line)
    const bullet = /^[-*]\s+(.*)$/.exec(line)
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line)
    if (!line) flush()
    else if (heading) {
      flush()
      blocks.push({ kind: (['h1', 'h2', 'h3'] as const)[heading[1].length - 1], text: heading[2] })
    } else if (bullet || numbered) {
      flush()
      const kind = bullet ? 'ul' : 'ol'
      const last = blocks[blocks.length - 1]
      const item = (bullet ?? numbered)![1]
      if (last && (last.kind === 'ul' || last.kind === 'ol') && last.kind === kind) last.items.push(item)
      else blocks.push({ kind, items: [item] })
    } else paragraph.push(line)
  }
  flush()
  return blocks
}

function inline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let at = 0
  for (const match of text.matchAll(INLINE)) {
    if (match.index! > at) nodes.push(text.slice(at, match.index))
    const [whole, bold, label, href, email] = match
    const key = `${match.index}`
    if (bold) nodes.push(<strong key={key}>{bold}</strong>)
    else if (label && href && SAFE_LINK.test(href))
      nodes.push(
        <a key={key} href={href} className="font-semibold text-brand-700 underline" {...(/^https?:/i.test(href) && { target: '_blank', rel: 'noopener noreferrer' })}>
          {label}
        </a>,
      )
    else if (email)
      nodes.push(
        <a key={key} href={`mailto:${email}`} className="font-semibold text-brand-700 underline">
          {email}
        </a>,
      )
    else nodes.push(whole)
    at = match.index! + whole.length
  }
  if (at < text.length) nodes.push(text.slice(at))
  return nodes
}

export function Markdown({ source, className = '' }: { source: string; className?: string }) {
  return (
    <div className={`space-y-4 text-[15px] leading-relaxed text-slate-700 ${className}`}>
      {parse(source).map((block, index) => {
        if (block.kind === 'h1') return <h2 key={index} className="pt-2 font-display text-2xl font-semibold text-slate-900">{inline(block.text)}</h2>
        if (block.kind === 'h2') return <h2 key={index} className="pt-4 font-display text-xl font-semibold text-slate-900">{inline(block.text)}</h2>
        if (block.kind === 'h3') return <h3 key={index} className="pt-1 text-base font-semibold text-slate-900">{inline(block.text)}</h3>
        if (block.kind === 'p') return <p key={index}>{inline(block.text)}</p>
        if (!('items' in block)) return null
        const List = block.kind === 'ul' ? 'ul' : 'ol'
        return (
          <List key={index} className={`space-y-2 pl-5 ${block.kind === 'ul' ? 'list-disc' : 'list-decimal'}`}>
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{inline(item)}</li>
            ))}
          </List>
        )
      })}
    </div>
  )
}
