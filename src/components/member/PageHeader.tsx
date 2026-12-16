import type { ReactNode } from 'react'
import { ChevronLeftIcon } from '@heroicons/react/24/outline'
import { Link } from '@/lib/router'

type PageHeaderProps = {
  title: string
  subtitle?: ReactNode
  backTo?: string
  backLabel?: string
}

export const PageHeader = ({ title, subtitle, backTo, backLabel }: PageHeaderProps) => (
  <header className="mb-4 flex items-start gap-2 px-1">
    {backTo && (
      <Link
        to={backTo}
        aria-label={backLabel ?? 'Back'}
        className="-ml-2 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-slate-700 transition hover:bg-white"
      >
        <ChevronLeftIcon className="h-5 w-5" />
      </Link>
    )}
    <div className="min-w-0">
      <h1 className="font-display text-2xl font-semibold leading-9 text-slate-900">{title}</h1>
      {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
    </div>
  </header>
)
