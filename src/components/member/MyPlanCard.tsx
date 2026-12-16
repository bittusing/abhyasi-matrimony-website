import type { ComponentType, SVGProps } from 'react'
import {
  BoltIcon,
  ChatBubbleLeftRightIcon,
  CheckIcon,
  EyeIcon,
  PhoneIcon,
  ShareIcon,
  SparklesIcon,
  TrophyIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import type { MyMembership } from '../../types/membership'

const DAY = 24 * 60 * 60 * 1000
const RING_RADIUS = 44
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

const benefitIcons: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  contactViews: PhoneIcon,
  chat: ChatBubbleLeftRightIcon,
  profileVisitors: EyeIcon,
  goldBadge: TrophyIcon,
  superInterests: SparklesIcon,
  spotlights: BoltIcon,
  contactSharing: ShareIcon,
  topProfiles: UserGroupIcon,
}

const formatDate = (isoDate: string) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(isoDate))

const DaysLeftRing = ({ membership }: { membership: MyMembership }) => {
  const { daysLeft, membershipStartDate, memberShipExpiryDate } = membership
  const totalDays = membershipStartDate
    ? (new Date(memberShipExpiryDate).getTime() - new Date(membershipStartDate).getTime()) / DAY
    : daysLeft
  const share = Math.min(1, Math.max(0, daysLeft / Math.max(1, totalDays)))

  return (
    <div className="relative h-28 w-28 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={RING_RADIUS} fill="none" strokeWidth="7" className="stroke-white/20" />
        <circle
          cx="50"
          cy="50"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={RING_LENGTH * (1 - share)}
          className="stroke-accent-300"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold leading-none">{daysLeft}</span>
        <span className="mt-1 text-xs text-white/85">{daysLeft === 1 ? 'day left' : 'days left'}</span>
      </div>
    </div>
  )
}

/** The member's running plan: time left and what is still available. */
export const MyPlanCard = ({ membership }: { membership: MyMembership }) => (
  <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
    <div className="flex items-center justify-between gap-6 bg-brand-800 p-6 text-white sm:p-8">
      <div>
        <h1 className="font-display text-2xl font-semibold sm:text-3xl">Your {membership.planName} plan is running</h1>
        <p className="mt-2 text-sm text-white/85">Valid till {formatDate(membership.memberShipExpiryDate)}</p>
      </div>
      <DaysLeftRing membership={membership} />
    </div>

    <ul className="grid gap-px bg-slate-200 sm:grid-cols-2">
      {membership.benefits.map((benefit) => {
        const Icon = benefitIcons[benefit.key] ?? CheckIcon
        return (
          <li key={benefit.key} className="flex items-center gap-4 bg-white p-5">
            <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900">{benefit.label}</p>
              <p className="text-sm text-slate-600">{benefit.description}</p>
            </div>
            {benefit.type === 'count' && (
              <p className="text-right text-sm text-slate-600">
                <span className="block text-xl font-bold text-slate-900">{benefit.remaining}</span>
                of {benefit.total} left
              </p>
            )}
          </li>
        )
      })}
    </ul>
  </section>
)
