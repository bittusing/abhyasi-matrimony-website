import type { ComponentType, MouseEvent, ReactNode, SVGProps } from 'react'
import {
  AcademicCapIcon,
  BriefcaseIcon,
  CameraIcon,
  ChatBubbleLeftRightIcon,
  CheckIcon,
  HeartIcon,
  LockClosedIcon,
  MapPinIcon,
  NoSymbolIcon,
  PhoneIcon,
  SparklesIcon,
  StarIcon,
  UserIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon, SparklesIcon as SparklesSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'
import { Link } from '@/lib/router'
import { cn } from '@/lib/cn'
import type { MatchProfile } from '../../types/match'
import { ChatButton } from '../chat/ChatButton'
import { MemberBadges } from './MemberBadges'
import { MemberPhoto } from './MemberPhoto'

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

const DAY = 24 * 60 * 60 * 1000
const within = (date: string | undefined, days: number) =>
  Boolean(date) && Date.now() - new Date(date as string).getTime() < days * DAY

export const isActiveToday = (profile: MatchProfile) => within(profile.lastActiveAt, 1)
export const isNewMember = (profile: MatchProfile) => within(profile.joinedAt, 7)

const join = (...parts: Array<string | undefined>) => parts.filter(Boolean).join(' • ')

const Detail = ({ icon: DetailIcon, children }: { icon: Icon; children: ReactNode }) =>
  children ? (
    <p className="flex items-start gap-2 text-sm leading-5 text-slate-700">
      <DetailIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </p>
  ) : null

const actionClass =
  'flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-1 py-3 text-[13px] font-medium text-slate-800 transition hover:bg-brand-100/60 disabled:cursor-wait disabled:opacity-50 max-sm:flex-col max-sm:gap-1 max-sm:py-2.5 max-sm:text-xs'

/** One member in a list: photo on the left, details on the right, actions below. */
export const MatchCard = ({ profile, actions, interestSent, pending, note, offerSuper, onAction }: MatchCardProps) => {
  const profileUrl = `/profile/${profile.id}`

  const buttons: Record<Exclude<CardAction, 'chat' | 'contact' | 'super'>, { label: string; icon: Icon; highlighted?: boolean }> = {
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

  const stop = (event: MouseEvent) => event.stopPropagation()

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <Link to={profileUrl} className="flex min-h-[200px]">
        <div className="relative w-32 flex-shrink-0 bg-slate-200 sm:w-44">
          <MemberPhoto
            src={profile.photo}
            gender={profile.gender}
            alt={`Photo of ${profile.name}`}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          {profile.photosHidden && (
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-slate-900/70 px-1.5 py-1.5 text-xs font-medium text-white">
              <LockClosedIcon className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
              Private photo
            </span>
          )}
          {profile.photoCount > 1 && (
            <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-slate-900/70 px-1.5 py-0.5 text-xs font-medium text-white">
              <CameraIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Photos: </span>
              {profile.photoCount}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <div className="flex min-h-5 flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="text-xs font-medium text-emerald-700">
              {profile.superReceived ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                  <SparklesSolidIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  Super Interest
                </span>
              ) : isActiveToday(profile) ? (
                <>
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  Active today
                </>
              ) : isNewMember(profile) ? (
                'Just joined'
              ) : null}
            </p>
            <MemberBadges verified={profile.verified} goldBadge={profile.goldBadge} spotlight={profile.spotlight} />
          </div>

          <h2 className="mt-1 truncate font-display text-xl font-semibold text-slate-900 sm:text-[22px]">
            {profile.name}
            {profile.age ? `, ${profile.age}` : ''}
          </h2>
          <p className="text-xs text-slate-500">{profile.code}</p>

          <div className="mt-2.5 space-y-1.5">
            <Detail icon={MapPinIcon}>{join(profile.height, profile.city, profile.caste)}</Detail>
            <Detail icon={BriefcaseIcon}>{join(profile.occupation, profile.income)}</Detail>
            <Detail icon={AcademicCapIcon}>{profile.qualification}</Detail>
            <Detail icon={UserIcon}>
              {join(profile.maritalStatus, profile.managedBy && `Managed by ${profile.managedBy.toLowerCase()}`)}
            </Detail>
          </div>
          {note && <p className="mt-3 text-sm font-medium text-emerald-700">{note}</p>}
        </div>
      </Link>

      {offerSuper && (
        <button
          type="button"
          disabled={Boolean(pending)}
          onClick={() => onAction('super')}
          className="flex w-full items-center gap-2 border-t border-accent-200 bg-accent-50 px-4 py-2.5 text-left text-sm text-slate-800 transition hover:bg-accent-100 disabled:cursor-wait disabled:opacity-50"
        >
          <SparklesIcon className="h-5 w-5 flex-shrink-0 text-accent-700" aria-hidden="true" />
          <span className="min-w-0 flex-1">Want to be seen first?</span>
          <span className="flex-shrink-0 font-semibold text-brand-700">Make it a Super Interest</span>
        </button>
      )}

      {actions.length > 0 && (
        <div className="flex divide-x divide-brand-100 border-t border-brand-100 bg-brand-50" onClick={stop}>
          {actions.map((action) => {
            if (action === 'chat') {
              return (
                <ChatButton key={action} userId={profile.id} userName={profile.name} className={actionClass}>
                  <ChatBubbleLeftRightIcon className="h-5 w-5 text-brand-700" aria-hidden="true" />
                  Chat
                </ChatButton>
              )
            }
            if (action === 'contact') {
              return (
                <Link key={action} to={`${profileUrl}?contact=1`} className={actionClass}>
                  <PhoneIcon className="h-5 w-5 text-brand-700" aria-hidden="true" />
                  Contact
                </Link>
              )
            }
            if (action === 'super') return null
            const { label, icon: ActionIcon, highlighted } = buttons[action]
            return (
              <button
                key={action}
                type="button"
                disabled={Boolean(pending)}
                onClick={() => onAction(action)}
                className={cn(actionClass, highlighted && 'font-semibold text-brand-700')}
              >
                <ActionIcon className="h-5 w-5 text-brand-700" aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>
      )}
    </article>
  )
}
