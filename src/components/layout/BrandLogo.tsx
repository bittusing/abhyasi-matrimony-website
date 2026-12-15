import { Link } from 'react-router-dom'

export const BrandLogo = () => (
  <Link to="/" className="inline-flex items-center gap-2 font-display text-xl">
    <img
      src="/logo.png"
      alt="Abhyasi Matrimony"
      className="h-10 w-10 rounded-2xl object-cover shadow-lg"
    />
    <div className="flex flex-col leading-4">
      <span className="text-base font-semibold text-slate-900 dark:text-white">
        Abhyasi
      </span>
      <span className="text-xs font-medium uppercase tracking-wide text-brand-500">
        Matrimony
      </span>
    </div>
  </Link>
)
