import { EyeIcon } from '@heroicons/react/24/outline'
import { Link } from '@/lib/router'

/** Shown in place of a list that the member's current plan does not include. */
export const UpgradeCard = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center gap-4 rounded-2xl border border-accent-200 bg-accent-50 px-6 py-8 text-center sm:flex-row sm:text-left">
    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-accent-200 text-accent-800">
      <EyeIcon className="h-6 w-6" aria-hidden="true" />
    </span>
    <p className="flex-1 text-base font-medium text-slate-900">{message}</p>
    <Link
      to="/membership"
      className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500"
    >
      View plans
    </Link>
  </div>
)
