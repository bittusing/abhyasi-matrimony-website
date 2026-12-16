import { useEffect, useRef, useState, type ComponentType, type SVGProps } from 'react'
import {
  ChatBubbleLeftRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HeartIcon,
  LockClosedIcon,
  NoSymbolIcon,
  PhoneIcon,
  ShareIcon,
  SparklesIcon,
  StarIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { CheckCircleIcon, HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid'
import { useNavigate, useParams, useSearchParams } from '@/lib/router'
import { cn } from '@/lib/cn'
import { ChatButton } from '../components/chat/ChatButton'
import { Button } from '../components/common/Button'
import { Spinner } from '../components/common/Spinner'
import { ConfirmModal } from '../components/forms/ConfirmModal'
import { DetailCard, SectionCard } from '../components/member/DetailCard'
import { EmptyState } from '../components/member/MatchList'
import { MemberBadges } from '../components/member/MemberBadges'
import { SpendDialog, SuperInterestDialog } from '../components/member/SpendDialog'
import { MemberPhoto } from '../components/member/MemberPhoto'
import { useMember } from '../context/MemberContext'
import { ApiError } from '../hooks/useApiClient'
import { useMyMembership } from '../hooks/useMemberships'
import { useProfileActions } from '../hooks/useProfileActions'
import { useProfileDetail } from '../hooks/useProfileDetail'
import { useUnlockProfile } from '../hooks/useUnlockProfile'
import type { ProfileViewData } from '../types/profile'
import { showToast } from '../utils/toast'

const PhotoHeader = ({ profile }: { profile: ProfileViewData }) => {
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const photos = profile.allProfilePics ?? []
  const photo = photos[index]?.url ?? profile.avatar
  const move = (step: number) => setIndex((current) => (current + step + photos.length) % photos.length)
  const roundButton =
    'absolute flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/45 text-white transition hover:bg-slate-950/65'

  return (
    <div className="relative h-[68vh] max-h-[560px] min-h-[380px] overflow-hidden rounded-2xl bg-slate-800">
      <MemberPhoto
        src={photo}
        gender={profile.gender}
        alt=""
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
      />
      <MemberPhoto
        src={photo}
        gender={profile.gender}
        alt={`Photo ${index + 1} of ${profile.name}`}
        className="relative h-full w-full object-contain"
      />
      <button type="button" onClick={() => navigate(-1)} aria-label="Back" className={cn(roundButton, 'left-4 top-4')}>
        <ChevronLeftIcon className="h-6 w-6" />
      </button>
      {photos.length > 1 && (
        <>
          <span className="absolute right-4 top-4 rounded-full bg-slate-950/45 px-3 py-1.5 text-sm font-medium text-white">
            {index + 1} / {photos.length}
          </span>
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous photo"
            className={cn(roundButton, 'left-4 top-1/2 -translate-y-1/2')}
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next photo"
            className={cn(roundButton, 'right-4 top-1/2 -translate-y-1/2')}
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-5 pb-5 pt-24 text-white sm:px-6">
        {profile.photosHidden && (
          <p className="mb-3 flex max-w-sm items-start gap-2 text-sm text-white/90">
            <LockClosedIcon className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
            The photos are private. They open when {profile.name} sends you an interest or accepts yours.
          </p>
        )}
        <MemberBadges verified={profile.verified} goldBadge={profile.goldBadge} spotlight={profile.spotlight} className="mb-2" />
        <h1 className="font-display text-3xl font-semibold">
          {profile.name}
          {profile.age ? `, ${profile.age}` : ''}
        </h1>
        <p className="mt-1 text-[15px] text-white/90">
          {[profile.height.replace(/\s*\(.*\)/, ''), profile.caste, profile.location].filter(Boolean).join(' • ')}
        </p>
        <p className="mt-0.5 text-sm text-white/80">
          {[profile.profileId, profile.profileManagedBy && `Managed by ${profile.profileManagedBy.toLowerCase()}`]
            .filter(Boolean)
            .join(' • ')}
        </p>
      </div>
    </div>
  )
}

const CommonGround = ({ matches }: { matches: Array<{ label: string; isMatched: boolean; value: string }> }) => {
  if (matches.length === 0) return null
  const count = matches.filter(({ isMatched }) => isMatched).length
  return (
    <SectionCard title="How you match" subtitle={`${count} of ${matches.length} basic details are in line with yours`}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {matches.map(({ label, isMatched }) => (
          <li key={label} className="flex items-center gap-2.5 text-[15px] text-slate-800">
            {isMatched ? (
              <CheckCircleIcon className="h-5 w-5 flex-shrink-0 text-emerald-600" aria-label="Matches" />
            ) : (
              <span className="h-5 w-5 flex-shrink-0 rounded-full border-2 border-slate-300" role="img" aria-label="Differs" />
            )}
            {label}
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}

type BarButtonProps = {
  label: string
  /** Used on phones, where five buttons share one row */
  shortLabel?: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  onClick: () => void
  primary?: boolean
  disabled?: boolean
}

const barButtonClass =
  'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-xs font-medium transition disabled:cursor-wait disabled:opacity-50 sm:flex-row sm:gap-2 sm:py-3 sm:text-sm'

const BarButton = ({ label, shortLabel, icon: ButtonIcon, onClick, primary, disabled }: BarButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    className={cn(
      barButtonClass,
      primary ? 'bg-brand-600 text-white hover:bg-brand-700' : 'text-slate-800 hover:bg-slate-100',
    )}
  >
    <ButtonIcon className={cn('h-5 w-5 flex-shrink-0', !primary && 'text-brand-700')} aria-hidden="true" />
    {shortLabel && <span className="max-w-full truncate sm:hidden">{shortLabel}</span>}
    <span className={cn('max-w-full truncate', shortLabel && 'max-sm:hidden')}>{label}</span>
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

type OfferProps = {
  icon: ComponentType<SVGProps<SVGSVGElement>>
  title: string
  text: string
  label: string
  disabled: boolean
  onClick: () => void
}

/** Something extra the member can do here, with one button. */
const Offer = ({ icon: OfferIcon, title, text, label, disabled, onClick }: OfferProps) => (
  <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-accent-100 text-accent-700">
      <OfferIcon className="h-5 w-5" aria-hidden="true" />
    </span>
    <div className="min-w-[180px] flex-1">
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="text-sm text-slate-600">{text}</p>
    </div>
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="rounded-full border border-brand-600 px-5 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:cursor-wait disabled:opacity-50 max-[400px]:w-full"
    >
      {label}
    </button>
  </div>
)

export const ProfileViewPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { member } = useMember()
  const { profile, error, refetch } = useProfileDetail(id)
  const actions = useProfileActions()
  const { unlockProfile, isUnlocking } = useUnlockProfile()
  const [isUnlockOpen, setIsUnlockOpen] = useState(false)
  const [isBlockOpen, setIsBlockOpen] = useState(false)
  const [isSuperOpen, setIsSuperOpen] = useState(false)
  const [isShareOpen, setIsShareOpen] = useState(false)
  const { membership, isLoading: isMembershipLoading } = useMyMembership(isUnlockOpen)
  const contactRef = useRef<HTMLDivElement>(null)
  const openedFromLink = useRef(false)

  const openContact = () => {
    if (profile?.isUnlocked) contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    else setIsUnlockOpen(true)
  }

  // "Contact" on a card leads here with ?contact=1
  useEffect(() => {
    if (!profile || openedFromLink.current || searchParams.get('contact') !== '1') return
    openedFromLink.current = true
    openContact()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, searchParams])

  if (error && !profile) {
    return (
      <EmptyState title="We could not open this profile" action={<Button onClick={() => void refetch()}>Try again</Button>}>
        {error}
      </EmptyState>
    )
  }
  if (!profile) return <Spinner label="Loading profile" className="py-24" />

  const isOwnProfile = profile.id === member._id
  const isBusy = actions.pendingAction !== null
  const { sentInterest, receivedInterest } = profile
  const isMutual = sentInterest === 'accept' || receivedInterest === 'accept'
  const status = isOwnProfile ? 'This is how other members see your profile.' : statusText(profile)

  const canSendSuper =
    !isOwnProfile && !profile.isBlocked && !receivedInterest && !profile.superSent && (!sentInterest || sentInterest === 'new')

  const run = async (request: Promise<unknown>, message: string) => {
    try {
      await request
      showToast(message, 'success')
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
      await unlockProfile(profile.id)
      await refetch()
      setIsUnlockOpen(false)
      showToast('Contact details are now open.', 'success')
      window.requestAnimationFrame(() => contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    } catch (err) {
      setIsUnlockOpen(false)
      showToast(err instanceof Error ? err.message : 'Could not open this contact.', 'error')
      if (err instanceof ApiError && err.details.redirectToMembership) navigate('/membership')
    }
  }

  const block = async () => {
    setIsBlockOpen(false)
    try {
      await actions.blockProfile(profile.id)
      showToast(`${profile.name} is blocked.`, 'success')
      navigate('/matches', { replace: true })
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not block this member.', 'error')
    }
  }

  const accept = () => void run(actions.acceptInterest(profile.id), `You accepted ${profile.name}'s interest.`)
  const { familyDetails: family, kundaliDetails: kundali, lifestyleData: lifestyle, contactDetails: contact } = profile
  const siblings = (total?: number, married?: number) =>
    total === undefined ? '' : total === 0 ? 'None' : `${total}${married ? ` (${married} married)` : ''}`

  return (
    <div className="space-y-4">
      <PhotoHeader profile={profile} />

      {status && (
        <p className="rounded-2xl bg-accent-50 px-5 py-3.5 text-[15px] font-medium text-accent-900">{status}</p>
      )}

      {canSendSuper && (
        <Offer
          icon={SparklesIcon}
          title="Super Interest"
          text={`Be at the top of ${profile.name}'s interests, with a special badge.`}
          label={sentInterest === 'new' ? 'Make it super' : 'Send'}
          disabled={isBusy}
          onClick={() => setIsSuperOpen(true)}
        />
      )}

      {profile.isUnlocked && contact && (
        <div ref={contactRef} className="scroll-mt-24">
          <SectionCard
            title="Contact details"
            subtitle={
              profile.contactSharedWithMe
                ? `${contact.name || profile.name} has shared these with you. Please call at a suitable time.`
                : 'Please call at a suitable time.'
            }
          >
            <dl className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ['Name', contact.name, ''],
                  ['Phone number', contact.phoneNumber, 'tel:'],
                  ['Other phone', contact.altMobileNumber, 'tel:'],
                  ['Landline', contact.landline, 'tel:'],
                  ['Email', contact.email, 'mailto:'],
                  ['Other email', contact.alternateEmail, 'mailto:'],
                ] as const
              )
                .filter(([, value]) => value && value !== 'NA')
                .map(([label, value, link]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-500">{label}</dt>
                    <dd className="break-words text-base font-semibold text-slate-900">
                      {link ? (
                        <a href={`${link}${value}`} className="text-brand-700 hover:text-brand-600">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                ))}
            </dl>
          </SectionCard>
        </div>
      )}

      <DetailCard
        title={`About ${profile.name}`}
        text={profile.aboutMe}
        rows={[
          ['Height', profile.height],
          ['Lives in', profile.location],
          ['Marital status', profile.maritalStatus],
          ['Mother tongue', profile.motherTongue],
          ['Religion', profile.religion],
          ['Caste', profile.caste],
          ['Body type', profile.bodyType],
          ['Disability', profile.disability],
          ['Thalassemia', profile.thalassemia],
          ['HIV positive', profile.hivPositive],
        ]}
      />
      {!isOwnProfile && <CommonGround matches={profile.matchDetails?.matchData ?? []} />}
      <DetailCard
        title="Education"
        text={profile.aboutEducation}
        rows={[
          ['Highest qualification', profile.qualification],
          ['Other degree', profile.otherUGDegree],
          ['School', profile.school],
        ]}
      />
      <DetailCard
        title="Career"
        text={profile.aboutCareer}
        rows={[
          ['Occupation', profile.occupation],
          ['Works in', profile.employedIn],
          ['Organisation', profile.organisationName],
          ['Yearly income', profile.income],
          ['Open to settling abroad', profile.interestedInSettlingAbroad],
        ]}
      />
      <DetailCard
        title="Family"
        text={family?.aboutMyFamily}
        rows={[
          ['Family type', family?.familyType],
          ['Family status', family?.familyStatus],
          ['Family values', family?.familyValues],
          ['Family income', family?.familyIncome],
          ['Father', family?.fatherOccupation],
          ['Mother', family?.motherOccupation],
          ['Brothers', siblings(family?.brothers, family?.marriedBrothers)],
          ['Sisters', siblings(family?.sisters, family?.marriedSisters)],
          ['Gothra', family?.gothra],
          ['Living with parents', family?.livingWithParents],
          ['Family based in', family?.familyBasedOutOf],
        ]}
      />
      <DetailCard
        title="Horoscope"
        rows={[
          ['Date of birth', profile.dateOfBirth],
          ['Time of birth', kundali?.timeOfBirth],
          ['Place of birth', [kundali?.city, kundali?.state, kundali?.country].filter(Boolean).join(', ')],
          ['Manglik', kundali?.manglik],
          ['Rashi', kundali?.rashi],
          ['Nakshatra', kundali?.nakshatra],
        ]}
      />
      <DetailCard
        title="Lifestyle and interests"
        rows={[
          ['Diet', lifestyle?.dietaryHabits],
          ['Drinking', lifestyle?.drinkingHabits],
          ['Smoking', lifestyle?.smokingHabits],
          ['Languages', lifestyle?.languages],
          ['Hobbies', lifestyle?.hobbies],
          ['Interests', lifestyle?.interest],
          ['Music', lifestyle?.favMusic],
          ['Sports', lifestyle?.sports],
          ['Books', lifestyle?.books],
          ['Favourite read', lifestyle?.favRead],
          ['Movies', lifestyle?.movies],
          ['TV shows', lifestyle?.favTVShow],
          ['Cuisine', lifestyle?.cuisine],
          ['Dishes they cook', lifestyle?.foodICook],
          ['Dress style', lifestyle?.dress],
          ['Favourite holiday', lifestyle?.vacayDestination],
          ['Open to pets', lifestyle?.openToPets],
          ['Owns a house', lifestyle?.ownAHouse],
          ['Owns a car', lifestyle?.ownACar],
        ]}
      />

      {!isOwnProfile && profile.isBlocked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 shadow-sm">
          <p className="text-[15px] text-slate-700">You have blocked {profile.name}. You cannot contact each other.</p>
          <Button
            variant="secondary"
            disabled={isBusy}
            onClick={() => void run(actions.unblockProfile(profile.id), `${profile.name} is unblocked.`)}
          >
            Unblock
          </Button>
        </div>
      )}

      {!isOwnProfile && !profile.isBlocked && (
        <>
          {profile.contactSharedByMe ? (
            <Offer
              icon={ShareIcon}
              title="You have shared your contact"
              text={`${profile.name} can see your phone number and email.`}
              label="Stop sharing"
              disabled={isBusy}
              onClick={() =>
                void run(actions.shareContact(profile.id, false), `${profile.name} can no longer see your contact details.`)
              }
            />
          ) : (
            <Offer
              icon={ShareIcon}
              title="Share your contact"
              text={`Let ${profile.name} see your phone number and email.`}
              label="Share my contact"
              disabled={isBusy}
              onClick={() => setIsShareOpen(true)}
            />
          )}
          <button
            type="button"
            onClick={() => setIsBlockOpen(true)}
            className="mx-auto flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-brand-700"
          >
            <NoSymbolIcon className="h-4 w-4" aria-hidden="true" />
            Block this member
          </button>

          <div className="sticky bottom-3 z-30 flex gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg max-lg:mb-[-72px]">
            {receivedInterest === 'new' ? (
              <>
                <BarButton label="Accept" icon={CheckIcon} primary disabled={isBusy} onClick={accept} />
                <BarButton
                  label="Decline"
                  icon={XMarkIcon}
                  disabled={isBusy}
                  onClick={() => void run(actions.declineInterest(profile.id), 'Interest declined.')}
                />
              </>
            ) : receivedInterest === 'reject' ? (
              <BarButton label="Accept now" icon={CheckIcon} primary disabled={isBusy} onClick={accept} />
            ) : isMutual || sentInterest === 'reject' ? null : sentInterest === 'new' ? (
              <BarButton
                label="Cancel interest"
                shortLabel="Cancel"
                icon={HeartSolidIcon}
                disabled={isBusy}
                onClick={() => void run(actions.unsendInterest(profile.id), 'Interest cancelled.')}
              />
            ) : (
              <BarButton
                label="Interest"
                icon={HeartIcon}
                primary
                disabled={isBusy}
                onClick={() => void run(actions.sendInterest(profile.id), `Interest sent to ${profile.name}.`)}
              />
            )}
            {sentInterest !== 'reject' && (
              <>
                <BarButton label="Contact" icon={PhoneIcon} onClick={openContact} />
                <ChatButton
                  userId={profile.id}
                  userName={profile.name}
                  className={cn(barButtonClass, 'text-slate-800 hover:bg-slate-100')}
                >
                  <ChatBubbleLeftRightIcon className="h-5 w-5 flex-shrink-0 text-brand-700" aria-hidden="true" />
                  Chat
                </ChatButton>
              </>
            )}
            <BarButton
              label={profile.isShortlisted ? 'Shortlisted' : 'Shortlist'}
              icon={profile.isShortlisted ? StarSolidIcon : StarIcon}
              disabled={isBusy}
              onClick={() =>
                void (profile.isShortlisted
                  ? run(actions.unshortlistProfile(profile.id), 'Removed from shortlist.')
                  : run(actions.shortlistProfile(profile.id), 'Added to shortlist.'))
              }
            />
            {!isMutual && receivedInterest !== 'new' && (
              <BarButton
                label={profile.isIgnored ? 'Ignored' : 'Ignore'}
                icon={XMarkIcon}
                disabled={isBusy}
                onClick={() =>
                  void (profile.isIgnored
                    ? run(actions.unignoreProfile(profile.id), `${profile.name} will be shown in matches again.`)
                    : run(actions.ignoreProfile(profile.id), `${profile.name} is hidden from your matches.`))
                }
              />
            )}
          </div>
        </>
      )}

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
          void run(actions.sendSuperInterest(profile.id), `Super Interest sent to ${profile.name}.`).then(() => setIsSuperOpen(false))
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
        onConfirm={() => void block()}
      />
    </div>
  )
}
