import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type SVGProps } from 'react'
import { usePathname } from 'next/navigation'
import {
  ChatBubbleLeftRightIcon,
  CheckIcon,
  HeartIcon,
  PhoneIcon,
  SparklesIcon,
  StarIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'
import { useNavigate, useSearchParams } from '@/lib/router'
import { cn } from '@/lib/cn'
import { noteChange, readOpenList, refreshCard, updateOpenList, type CardChange } from '@/lib/openList'
import { ChatButton } from '../components/chat/ChatButton'
import { Button } from '../components/common/Button'
import { Spinner } from '../components/common/Spinner'
import { ConfirmModal } from '../components/forms/ConfirmModal'
import { EmptyState } from '../components/member/MatchList'
import { SpendDialog, SuperInterestDialog } from '../components/member/SpendDialog'
import { ProfileHeader } from '../components/profile/ProfileHeader'
import { ProfileSections } from '../components/profile/ProfileSections'
import { ProfileSlider } from '../components/profile/ProfileSlider'
import { useMember } from '../context/MemberContext'
import { ApiError } from '../hooks/useApiClient'
import { useMyMembership } from '../hooks/useMemberships'
import { useProfileActions } from '../hooks/useProfileActions'
import { useProfileDetails } from '../hooks/useProfileDetails'
import { useProfilePages } from '../hooks/useProfiles'
import { useUnlockProfile } from '../hooks/useUnlockProfile'
import type { ProfileViewData } from '../types/profile'
import { showToast } from '../utils/toast'

type BarButtonProps = {
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  onClick: () => void
  primary?: boolean
  disabled?: boolean
}

const barButtonClass =
  'group flex min-w-0 flex-1 flex-col items-center gap-1.5 text-xs font-medium text-white disabled:cursor-wait disabled:opacity-60 sm:text-[13px]'
const barIconClass = 'flex h-11 w-11 items-center justify-center rounded-full transition sm:h-12 sm:w-12'

const BarButton = ({ label, icon: ButtonIcon, onClick, primary, disabled }: BarButtonProps) => (
  <button type="button" onClick={onClick} disabled={disabled} className={barButtonClass}>
    <span className={cn(barIconClass, primary ? 'bg-brand-600 group-hover:bg-brand-500' : 'bg-white/15 group-hover:bg-white/30')}>
      <ButtonIcon className="h-6 w-6" aria-hidden="true" />
    </span>
    <span className="max-w-full truncate">{label}</span>
  </button>
)

/** One line on where things stand between the two members. */
const statusText = ({ name, sentInterest, receivedInterest, superSent, superReceived }: ProfileViewData) => {
  if (sentInterest === 'accept' || receivedInterest === 'accept') return 'You are both interested. Start a conversation.'
  if (receivedInterest === 'new') return `${name} has sent you ${superReceived ? 'a Super Interest' : 'an interest'}.`
  if (receivedInterest === 'reject') return 'You declined this interest.'
  if (sentInterest === 'reject') return `${name} has declined your interest.`
  if (sentInterest === 'new') return `You have sent ${superSent ? 'a Super Interest' : 'an interest'}. Waiting for a reply.`
  return null
}

/** The members before and after this one, when the profile was opened from a list. */
const useNeighbours = (id: string) => {
  const { loadNext } = useProfilePages()
  const [list, setList] = useState(readOpenList)
  const loading = useRef(false)

  const { previous, next, remaining } = useMemo(() => {
    const profiles = list?.profiles ?? []
    const index = profiles.findIndex((profile) => profile.id === id)
    if (index < 0) return { remaining: Infinity }
    const isShown = (profile: { id: string }) => !list?.changes[profile.id]?.hidden
    const following = profiles.slice(index + 1).filter(isShown)
    return { previous: profiles.slice(0, index).filter(isShown).at(-1)?.id, next: following[0]?.id, remaining: following.length }
  }, [id, list])

  // Going back leads to the card of this profile.
  useEffect(() => {
    if (readOpenList()?.profiles.some((profile) => profile.id === id)) updateOpenList({ viewed: id })
  }, [id])

  useEffect(() => {
    if (!list?.hasMore || remaining > 3 || loading.current) return
    loading.current = true
    const removed = list.profiles.filter((profile) => list.changes[profile.id]?.hidden).length
    loadNext(list.source, list.profiles, removed)
      .then(({ added, hasMore }) => {
        updateOpenList({ profiles: [...(readOpenList()?.profiles ?? list.profiles), ...added], hasMore })
        setList(readOpenList())
      })
      .catch(() => undefined) // the next slide tries again
      .finally(() => {
        loading.current = false
      })
  }, [list, loadNext, remaining])

  /** Tells the list what was done here */
  const note = useCallback(
    (change: CardChange) => {
      noteChange(id, change)
      setList(readOpenList())
    },
    [id],
  )

  return { previous, next, note }
}

const idIn = (pathname: string | null) => pathname?.split('/')[2] ?? ''

export const ProfileViewPage = () => {
  const navigate = useNavigate()
  const pathname = usePathname()
  const [searchParams] = useSearchParams()
  const [id, setId] = useState(() => idIn(pathname))
  const { member } = useMember()
  const { previous, next, note } = useNeighbours(id)
  const { profiles, errors, refetch } = useProfileDetails(id, previous, next)
  const actions = useProfileActions()
  const { unlockProfile, isUnlocking } = useUnlockProfile()
  const [isUnlockOpen, setIsUnlockOpen] = useState(false)
  const [isBlockOpen, setIsBlockOpen] = useState(false)
  const [isSuperOpen, setIsSuperOpen] = useState(false)
  const [isShareOpen, setIsShareOpen] = useState(false)
  const { membership, isLoading: isMembershipLoading } = useMyMembership(isUnlockOpen)
  const pageRef = useRef<HTMLDivElement>(null)
  const openedFromLink = useRef(false)
  const profile: ProfileViewData | undefined = profiles[id]

  // Follows a link to another profile. Sliding changes the address itself.
  useEffect(() => setId(idIn(window.location.pathname)), [pathname])

  useEffect(() => {
    if (!profile) return
    const { sentInterest, receivedInterest, isShortlisted, superSent } = profile
    refreshCard(profile.id, { sentInterest, receivedInterest, shortlisted: Boolean(isShortlisted), superSent: Boolean(superSent) })
  }, [profile])

  const slideTo = useCallback((target: string) => {
    setId(target)
    window.history.replaceState(null, '', `/profile/${target}`)
  }, [])

  const showContact = () =>
    pageRef.current?.querySelector('div:not([inert]) > [data-profile-page] [data-part="contact"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const openContact = () => {
    if (profile?.isUnlocked) showContact()
    else setIsUnlockOpen(true)
  }

  // "Contact" on a card leads here with ?contact=1
  useEffect(() => {
    if (!profile || openedFromLink.current || searchParams.get('contact') !== '1') return
    openedFromLink.current = true
    openContact()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, searchParams])

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/matches'))
  const isOwnProfile = id === member._id
  const isBusy = actions.pendingAction !== null

  /** `change`: how the card of this member looks afterwards in the list they came from */
  const run = async (request: Promise<unknown>, message: string, change?: CardChange) => {
    try {
      await request
      showToast(message, 'success')
      if (change) note(change)
      await refetch()
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'That did not work. Please try again.', 'error')
    }
  }

  const contactViews = membership?.benefits.find(({ key }) => key === 'contactViews')
  const viewsLeft = contactViews?.remaining ?? 0
  const unlockPrompt = isMembershipLoading
    ? { title: 'View contact details?', description: 'Checking your plan…', confirmLabel: 'Please wait…' }
    : viewsLeft > 0
      ? {
          title: 'View contact details?',
          description: `This uses 1 of your ${viewsLeft} remaining contact views. You can open this contact again any time for free.`,
          confirmLabel: isUnlocking ? 'Please wait…' : 'View contact',
        }
      : {
          title: contactViews ? 'You have used all your contact views' : 'Get a plan to view contact details',
          description: contactViews
            ? 'Add a plan to get more. Your remaining days are kept.'
            : 'A plan lets you see the phone number and email of the profiles you like.',
          confirmLabel: 'View plans',
        }

  const unlock = async () => {
    if (isUnlocking || isMembershipLoading) return
    if (viewsLeft === 0) {
      navigate('/membership')
      return
    }
    try {
      await unlockProfile(id)
      await refetch()
      setIsUnlockOpen(false)
      showToast('Contact details are now open.', 'success')
      window.requestAnimationFrame(showContact)
    } catch (err) {
      setIsUnlockOpen(false)
      showToast(err instanceof Error ? err.message : 'Could not open this contact.', 'error')
      if (err instanceof ApiError && err.details.redirectToMembership) navigate('/membership')
    }
  }

  const block = async (blocked: ProfileViewData) => {
    setIsBlockOpen(false)
    try {
      await actions.blockProfile(blocked.id)
      showToast(`${blocked.name} is blocked.`, 'success')
      note({ hidden: true })
      navigate('/matches', { replace: true })
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not block this member.', 'error')
    }
  }

  const renderProfile = (profileId: string) => {
    const shown = profiles[profileId]
    if (!shown) {
      return errors[profileId] ? (
        <EmptyState title="We could not open this profile" action={<Button onClick={() => void refetch()}>Try again</Button>}>
          {errors[profileId]}
        </EmptyState>
      ) : (
        <div className="min-h-[80vh] border border-slate-200 bg-white">
          <Spinner label="Loading profile" className="py-48" />
        </div>
      )
    }
    const isOwn = shown.id === member._id
    const status = isOwn ? 'This is how other members see your profile.' : statusText(shown)
    return (
      <div data-profile-page className="rounded-xl border border-slate-200 bg-white">
        <ProfileHeader
          profile={shown}
          isOwn={isOwn}
          busy={isBusy}
          onBack={goBack}
          onRequestPhoto={() =>
            void run(actions.requestPhoto(shown.id), `We have told ${shown.name} that you would like to see a photo.`, { photoRequested: true })
          }
          onIgnore={() =>
            void (shown.isIgnored
              ? run(actions.unignoreProfile(shown.id), `${shown.name} will be shown in matches again.`, { hidden: false })
              : run(actions.ignoreProfile(shown.id), `${shown.name} is hidden from your matches.`, { hidden: true }))
          }
          onBlock={() => setIsBlockOpen(true)}
        />
        {status && <p className="bg-accent-50 px-5 py-3.5 text-[15px] font-medium text-accent-900">{status}</p>}
        {shown.isBlocked && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 px-5 py-4">
            <p className="text-[15px] text-slate-700">You have blocked {shown.name}. You cannot contact each other.</p>
            <Button
              variant="secondary"
              disabled={isBusy}
              onClick={() => void run(actions.unblockProfile(shown.id), `${shown.name} is unblocked.`, { hidden: false })}
            >
              Unblock
            </Button>
          </div>
        )}
        <ProfileSections
          profile={shown}
          isOwn={isOwn}
          busy={isBusy}
          onViewContact={openContact}
          onShare={() => setIsShareOpen(true)}
          onStopSharing={() => void run(actions.shareContact(shown.id, false), `${shown.name} can no longer see your contact details.`)}
        />
      </div>
    )
  }

  const renderActions = ({ name, sentInterest, receivedInterest, superSent, isShortlisted }: ProfileViewData) => {
    const isMutual = sentInterest === 'accept' || receivedInterest === 'accept'
    const canSendSuper = !receivedInterest && !superSent && (!sentInterest || sentInterest === 'new')
    const accept = () => void run(actions.acceptInterest(id), `You accepted ${name}'s interest.`, { accepted: true })
    return (
      <div className="sticky bottom-3 z-30 mx-auto mt-4 flex max-w-[576px] gap-1 rounded-2xl bg-slate-900/85 px-2 py-3 shadow-xl backdrop-blur max-lg:mb-[-72px] sm:px-4">
        {receivedInterest === 'new' ? (
          <>
            <BarButton label="Accept" icon={CheckIcon} primary disabled={isBusy} onClick={accept} />
            <BarButton
              label="Decline"
              icon={XMarkIcon}
              disabled={isBusy}
              onClick={() => void run(actions.declineInterest(id), 'Interest declined.', { hidden: true })}
            />
          </>
        ) : receivedInterest === 'reject' ? (
          <BarButton label="Accept now" icon={CheckIcon} primary disabled={isBusy} onClick={accept} />
        ) : isMutual || sentInterest === 'reject' ? null : sentInterest === 'new' ? (
          <BarButton
            label="Cancel interest"
            icon={HeartSolidIcon}
            primary
            disabled={isBusy}
            onClick={() => void run(actions.unsendInterest(id), 'Interest cancelled.', { interestSent: false, superSent: false })}
          />
        ) : (
          <BarButton
            label="Interest"
            icon={HeartIcon}
            primary
            disabled={isBusy}
            onClick={() => void run(actions.sendInterest(id), `Interest sent to ${name}.`, { interestSent: true })}
          />
        )}
        {canSendSuper && <BarButton label="Super Interest" icon={SparklesIcon} disabled={isBusy} onClick={() => setIsSuperOpen(true)} />}
        {isMutual && <BarButton label="Contact" icon={PhoneIcon} primary onClick={openContact} />}
        <BarButton
          label={isShortlisted ? 'Shortlisted' : 'Shortlist'}
          icon={isShortlisted ? StarSolidIcon : StarIcon}
          disabled={isBusy}
          onClick={() =>
            void (isShortlisted
              ? run(actions.unshortlistProfile(id), 'Removed from shortlist.', { shortlisted: false })
              : run(actions.shortlistProfile(id), 'Added to shortlist.', { shortlisted: true }))
          }
        />
        {sentInterest !== 'reject' && (
          <ChatButton key={id} userId={id} userName={name} className={barButtonClass}>
            <span className={cn(barIconClass, 'bg-white/15 group-hover:bg-white/30')}>
              <ChatBubbleLeftRightIcon className="h-6 w-6" aria-hidden="true" />
            </span>
            Chat
          </ChatButton>
        )}
      </div>
    )
  }

  return (
    <div ref={pageRef}>
      <ProfileSlider id={id} previous={previous} next={next} onSlide={slideTo}>
        {renderProfile}
      </ProfileSlider>

      {profile && !isOwnProfile && !profile.isBlocked && renderActions(profile)}

      {profile && (
        <>
      <ConfirmModal
        open={isUnlockOpen}
        {...unlockPrompt}
        onCancel={() => !isUnlocking && setIsUnlockOpen(false)}
        onConfirm={() => void unlock()}
      />
      <SuperInterestDialog
        open={isSuperOpen}
        name={profile.name}
        busy={actions.pendingAction?.type === 'super-interest'}
        onCancel={() => setIsSuperOpen(false)}
        onConfirm={() =>
          void run(actions.sendSuperInterest(profile.id), `Super Interest sent to ${profile.name}.`, { interestSent: true, superSent: true }).then(() =>
            setIsSuperOpen(false),
          )
        }
      />
      <SpendDialog
        open={isShareOpen}
        feature="contactSharing"
        title={`Share your contact with ${profile.name}?`}
        description={() => `${profile.name} will see your name, phone number and email. You can stop sharing at any time.`}
        confirmLabel="Share"
        without={{ title: 'Contact sharing is part of a plan', description: 'With a plan you can share your phone number with the members you choose.' }}
        busy={actions.pendingAction?.type === 'share-contact'}
        onCancel={() => setIsShareOpen(false)}
        onConfirm={() =>
          void run(actions.shareContact(profile.id, true), `Your contact is shared with ${profile.name}.`).then(() => setIsShareOpen(false))
        }
      />
      <ConfirmModal
        open={isBlockOpen}
        title={`Block ${profile.name}?`}
        description="You will not see each other anywhere on Abhyasi Matrimony. You can unblock them later in Activity."
        confirmLabel="Block"
        onCancel={() => setIsBlockOpen(false)}
        onConfirm={() => void block(profile)}
      />
        </>
      )}
    </div>
  )
}
