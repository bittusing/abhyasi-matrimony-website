import { cn } from '../../lib/cn'

export const Spinner = ({ label, className }: { label: string; className?: string }) => (
  <div role="status" className={cn('flex flex-col items-center gap-3 text-sm text-slate-600', className)}>
    <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-brand-600 border-r-transparent" />
    {label}…
  </div>
)
