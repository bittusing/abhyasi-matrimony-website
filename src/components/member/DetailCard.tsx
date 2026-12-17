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
