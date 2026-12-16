import { BoltIcon, CheckBadgeIcon, TrophyIcon } from '@heroicons/react/24/solid'
import { cn } from '../../lib/cn'

type MemberBadgesProps = {
  verified?: boolean
  goldBadge?: boolean
  spotlight?: boolean
  className?: string
}

/** Spotlight, Verified and Gold badges, sized to sit on top of a profile photo. */
export const MemberBadges = ({ verified, goldBadge, spotlight, className }: MemberBadgesProps) => {
  if (!verified && !goldBadge && !spotlight) return null
  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {spotlight && (
        <span className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-2 py-0.5 text-[11px] font-semibold text-white shadow">
          <BoltIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Spotlight
        </span>
      )}
      {goldBadge && (
        <span className="inline-flex items-center gap-1 rounded-full bg-accent-300 px-2 py-0.5 text-[11px] font-semibold text-accent-900 shadow">
          <TrophyIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Gold
        </span>
      )}
      {verified && (
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-700 shadow">
          <CheckBadgeIcon className="h-3.5 w-3.5" aria-hidden="true" />
          Verified
        </span>
      )}
    </div>
  )
}
