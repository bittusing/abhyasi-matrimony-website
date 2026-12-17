import type { ComponentType, ReactNode, SVGProps } from 'react'
import {
  AcademicCapIcon,
  BriefcaseIcon,
  ChatBubbleLeftRightIcon,
  CheckIcon,
  HeartIcon,
  LockClosedIcon,
  NoSymbolIcon,
  PhoneIcon,
  Square2StackIcon,
  SparklesIcon,
  StarIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { CheckBadgeIcon, HeartIcon as HeartSolidIcon, SparklesIcon as SparklesSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'
import { Link } from '@/lib/router'
import { cn } from '@/lib/cn'
import type { MatchProfile } from '../../types/match'
import { activeText, isWithinDays } from '../../utils/activeText'
import { ChatButton } from '../chat/ChatButton'
import { MemberPhoto } from './MemberPhoto'
import { RingsIcon } from './RingsIcon'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

export type CardAction =
  | 'interest'
  | 'cancel-interest'
  | 'shortlist'
  | 'ignore'
  | 'chat'
  | 'contact'
  | 'accept'
  | 'decline'
  | 'accept-again'
  | 'unignore'
  | 'unblock'
  | 'super'
  | 'stop-sharing'
  | 'request-photo'

type MatchCardProps = {
  profile: MatchProfile
  actions: CardAction[]
  interestSent?: boolean
  /** Action currently being saved for this card */
  pending?: CardAction | null
  /** A line under the details, e.g. "You accepted this interest" */
  note?: string
  /** Offer to turn the interest that was just sent into a Super Interest */
  offerSuper?: boolean
  onAction: (action: CardAction) => void
}

const join = (...parts: Array<string | undefined>) => parts.filter(Boolean).join(' • ')

const Detail = ({ icon: DetailIcon, children }: { icon: Icon; children: ReactNode }) =>
  children ? (
    <span className="flex min-w-0 items-start gap-2">
      <DetailIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </span>
  ) : null

const actionClass =
  'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-2 text-center text-xs font-medium leading-4 text-slate-800 transition hover:bg-brand-100/60 disabled:cursor-wait disabled:opacity-50 sm:flex-row sm:gap-1.5 sm:text-[13px]'

/** The one thing worth a ribbon in the corner of the card. */
const Ribbon = ({ profile }: { profile: MatchProfile }) => {
  const [text, look] = profile.spotlight
    ? ['Spotlight', 'bg-brand-700 text-white']
    : profile.goldBadge
      ? ['Gold', 'bg-accent-300 text-accent-900']
      : profile.compatible
        ? ['Most compatible', 'bg-brand-100 text-brand-800']
        : ['', '']
  return text ? <span className={cn('flex-shrink-0 rounded-l-full py-1 pl-3 pr-2.5 text-[11px] font-semibold leading-4', look)}>{text}</span> : null
}

/** One member in a list: photo on the left, details and actions on the right. */
export const MatchCard = ({ profile, actions, interestSent, pending, note, offerSuper, onAction }: MatchCardProps) => {
  const profileUrl = `/profile/${profile.id}`

  const buttons: Record<
    Exclude<CardAction, 'chat' | 'contact' | 'super' | 'request-photo'>,
    { label: string; icon: Icon; highlighted?: boolean }
  > = {
    interest: interestSent
      ? profile.superSent
        ? { label: 'Super sent', icon: SparklesSolidIcon, highlighted: true }
        : { label: 'Sent', icon: HeartSolidIcon, highlighted: true }
      : { label: 'Interest', icon: HeartIcon },
    'cancel-interest': { label: 'Cancel interest', icon: XMarkIcon },
    shortlist: profile.shortlisted
      ? { label: 'Shortlisted', icon: StarSolidIcon, highlighted: true }
      : { label: 'Shortlist', icon: StarIcon },
    ignore: { label: 'Ignore', icon: XMarkIcon },
    accept: { label: 'Accept', icon: CheckIcon, highlighted: true },
    decline: { label: 'Decline', icon: XMarkIcon },
    'accept-again': { label: 'Accept now', icon: CheckIcon },
    unignore: { label: 'Stop ignoring', icon: NoSymbolIcon },
    unblock: { label: 'Unblock', icon: NoSymbolIcon },
    'stop-sharing': { label: 'Stop sharing', icon: NoSymbolIcon },
  }

  return (
    <article
      data-profile={profile.id}
      className="grid scroll-mt-40 grid-cols-[128px_minmax(0,1fr)] overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-[168px_minmax(0,1fr)]"
    >
      <div className="relative min-h-[188px] bg-slate-200 sm:row-span-2 sm:min-h-[222px]">
        <Link to={profileUrl} prefetch={false} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <MemberPhoto
            src={profile.photo}
            gender={profile.gender}
            alt=""
            className={cn('h-full w-full object-cover object-top', !profile.photo && 'opacity-60')}
          />
        </Link>
        {profile.photoCount > 0 && (
          <span className="pointer-events-none absolute right-2 top-2 flex items-center gap-1 rounded-full bg-slate-950/55 px-2 py-0.5 text-xs font-medium text-white">
            <Square2StackIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">Photos: </span>
            {profile.photoCount}
          </span>
        )}
        {profile.photosHidden ? (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-slate-900/70 px-1.5 py-1.5 text-xs font-medium text-white">
            <LockClosedIcon className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
            Private photo
          </span>
        ) : (
          !profile.photo &&
          !actions.includes('unblock') && (
            <button
              type="button"
              disabled={profile.photoRequested || Boolean(pending)}
              onClick={() => onAction('request-photo')}
              className="absolute inset-x-2 bottom-3 mx-auto max-w-[136px] rounded-full border border-brand-600 bg-white px-2 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50 disabled:cursor-default disabled:border-slate-300 disabled:text-slate-600"
            >
              {profile.photoRequested ? 'Requested' : 'Request photo'}
            </button>
          )
        )}
      </div>

      <div className="flex min-w-0 flex-col pb-3 pt-3 sm:pt-3.5">
        <div className="flex min-h-6 items-start justify-between gap-2 pl-3 sm:pl-4">
          {profile.superReceived ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-semibold leading-4 text-white">
              <SparklesSolidIcon className="h-3.5 w-3.5" aria-hidden="true" />
              Super Interest
            </span>
          ) : (
            <span className="pt-1 text-xs leading-4 text-slate-600">
              {activeText(profile.lastActiveAt) || (isWithinDays(profile.joinedAt, 7) ? 'Just joined' : '')}
            </span>
          )}
          <Ribbon profile={profile} />
        </div>

        <Link to={profileUrl} prefetch={false} className="block flex-1 px-3 sm:px-4">
          <h2 className="flex items-center gap-1.5 font-display text-xl font-semibold text-slate-900 sm:text-2xl">
            <span className="truncate">
              {profile.name}
              {profile.age ? `, ${profile.age}` : ''}
            </span>
            {profile.verified && <CheckBadgeIcon className="h-5 w-5 flex-shrink-0 text-emerald-600" role="img" aria-label="Verified" />}
          </h2>
          <div className="mt-1 space-y-1.5 text-sm leading-5 text-slate-700">
            <p>{join(profile.height, profile.city, profile.caste)}</p>
            <Detail icon={BriefcaseIcon}>{join(profile.occupation, profile.income && `${profile.income} p.a.`)}</Detail>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5">
              <Detail icon={AcademicCapIcon}>{profile.qualification}</Detail>
              <Detail icon={RingsIcon}>{profile.maritalStatus}</Detail>
            </div>
          </div>
          {note && <p className="mt-2 text-sm font-medium text-emerald-700">{note}</p>}
        </Link>
      </div>

      <div className="col-span-2 self-end sm:col-span-1">
        {offerSuper && (
          <button
            type="button"
            disabled={Boolean(pending)}
            onClick={() => onAction('super')}
            className="flex w-full items-center gap-2 bg-accent-50 px-4 py-2.5 text-left text-sm text-slate-800 transition hover:bg-accent-100 disabled:cursor-wait disabled:opacity-50"
          >
            <SparklesIcon className="h-5 w-5 flex-shrink-0 text-accent-700" aria-hidden="true" />
            <span className="min-w-0 flex-1">Want to be seen first?</span>
            <span className="flex-shrink-0 font-semibold text-brand-700">Make it super</span>
          </button>
        )}
        {actions.length > 0 && (
          <div className="flex min-h-[60px] bg-brand-50 px-1">
            {actions.map((action) => {
              if (action === 'chat') {
                return (
                  <ChatButton key={action} userId={profile.id} userName={profile.name} className={actionClass}>
                    <ChatBubbleLeftRightIcon className="h-5 w-5 flex-shrink-0 text-brand-600" aria-hidden="true" />
                    Chat
                  </ChatButton>
                )
              }
              if (action === 'contact') {
                return (
                  <Link key={action} to={`${profileUrl}?contact=1`} prefetch={false} className={actionClass}>
                    <PhoneIcon className="h-5 w-5 flex-shrink-0 text-brand-600" aria-hidden="true" />
                    Contact
                  </Link>
                )
              }
              if (action === 'super' || action === 'request-photo') return null
              const { label, icon: ActionIcon, highlighted } = buttons[action]
              return (
                <button
                  key={action}
                  type="button"
                  disabled={Boolean(pending)}
                  onClick={() => onAction(action)}
                  className={cn(actionClass, highlighted && 'font-semibold text-brand-700')}
                >
                  <ActionIcon className="h-5 w-5 flex-shrink-0 text-brand-600" aria-hidden="true" />
                  {label}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </article>
  )
}
