import type { ReactNode } from 'react'

export type DetailRow = [label: string, value: string | number | string[] | null | undefined]

const EMPTY_VALUES = new Set(['', 'N/A', 'NA', 'Not filled', 'Not specified'])

export const readValue = (value: DetailRow[1]): string => {
  const text = Array.isArray(value) ? value.join(', ') : String(value ?? '')
  return EMPTY_VALUES.has(text.trim()) ? '' : text
}

export const SectionCard = ({
  title,
  subtitle,
  action,
  children,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
  children: ReactNode
}) => (
  <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="font-display text-lg font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
      </div>
      {action}
    </div>
    <div className="mt-4">{children}</div>
  </section>
)

/** A section of a profile. Rows without a value are left out; with none left, nothing is shown. */
export const DetailCard = ({ title, text, rows }: { title: string; text?: string; rows: DetailRow[] }) => {
  const filled = rows.map(([label, value]) => [label, readValue(value)]).filter(([, value]) => value)
  if (filled.length === 0 && !text) return null
  return (
    <SectionCard title={title}>
      {text && <p className="mb-4 whitespace-pre-line text-[15px] leading-6 text-slate-700">{text}</p>}
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {filled.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="text-[15px] text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  )
}
