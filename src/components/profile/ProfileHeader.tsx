import { useEffect, useRef, useState } from 'react'
import {
  ChevronLeftIcon,
  EllipsisVerticalIcon,
  LockClosedIcon,
  NoSymbolIcon,
  ShareIcon,
  Square2StackIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { cn } from '@/lib/cn'
import type { ProfileViewData } from '../../types/profile'
import { lastSeenText } from '../../utils/activeText'
import { showToast } from '../../utils/toast'
import { MemberBadges } from '../member/MemberBadges'
import { MemberPhoto } from '../member/MemberPhoto'
import { PhotoGallery } from './PhotoGallery'

/** The parts of a profile the tabs lead to. */
export const PROFILE_PARTS = [
  { key: 'about', label: 'About me' },
  { key: 'family', label: 'Family' },
  { key: 'looking-for', label: 'Looking for' },
] as const

type ProfileHeaderProps = {
  profile: ProfileViewData
  isOwn: boolean
  busy: boolean
  onBack: () => void
  onRequestPhoto: () => void
  onIgnore: () => void
  onBlock: () => void
}

const menuItem = 'flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-slate-800 transition hover:bg-slate-100 disabled:opacity-50'

const MoreMenu = ({ profile, busy, onIgnore, onBlock }: Pick<ProfileHeaderProps, 'profile' | 'busy' | 'onIgnore' | 'onBlock'>) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const share = async () => {
    const url = `${window.location.origin}/profile/${profile.id}`
    try {
      if (navigator.share) await navigator.share({ title: `${profile.name} on Abhyasi Matrimony`, url })
      else {
        await navigator.clipboard.writeText(url)
        showToast('Link copied.', 'success')
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) showToast('Could not share this profile.', 'error')
    }
  }

  const choose = (action: () => unknown) => () => {
    setOpen(false)
    void action()
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="More options"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/55 text-white transition hover:bg-slate-950/75"
      >
        <EllipsisVerticalIcon className="h-6 w-6" />
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-10 w-56 max-sm:right-6 overflow-hidden rounded-xl bg-white py-1.5 shadow-xl">
          <button type="button" onClick={choose(share)} className={menuItem}>
            <ShareIcon className="h-5 w-5 text-slate-500" aria-hidden="true" />
            Share profile
          </button>
          {!profile.isBlocked && (
            <>
              {(profile.isIgnored || (profile.receivedInterest !== 'new' && profile.sentInterest !== 'accept' && profile.receivedInterest !== 'accept')) && (
                <button type="button" disabled={busy} onClick={choose(onIgnore)} className={menuItem}>
                  <XMarkIcon className="h-5 w-5 text-slate-500" aria-hidden="true" />
                  {profile.isIgnored ? 'Stop ignoring' : 'Ignore profile'}
                </button>
              )}
              <button type="button" onClick={choose(onBlock)} className={menuItem}>
                <NoSymbolIcon className="h-5 w-5 text-slate-500" aria-hidden="true" />
                Block profile
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

/** Photo, name and the tabs at the top of a profile. */
export const ProfileHeader = ({ profile, isOwn, busy, onBack, onRequestPhoto, onIgnore, onBlock }: ProfileHeaderProps) => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const photos = profile.allProfilePics ?? []
  const hasPhoto = photos.length > 0
  const gallery = [...photos].sort((a, b) => Number(b.primary) - Number(a.primary))

  const goTo = (part: string) =>
    headerRef.current?.parentElement?.querySelector(`[data-part="${part}"]`)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    })

  return (
    <header ref={headerRef}>
      <div className="flex h-14 items-center px-2 sm:h-16 sm:px-4">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 items-center gap-1 rounded-full pl-1.5 pr-4 text-[15px] font-medium text-slate-800 transition hover:bg-slate-100"
        >
          <ChevronLeftIcon className="h-6 w-6" aria-hidden="true" />
          Back
        </button>
      </div>

      <div className="relative h-[420px] overflow-hidden bg-slate-700 sm:h-[400px]">
        {hasPhoto && (
          <img src={profile.avatar ?? ''} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />
        )}
        <MemberPhoto
          src={profile.avatar}
          gender={profile.gender}
          alt={hasPhoto ? `Photo of ${profile.name}` : ''}
          className={cn('absolute inset-0 h-full w-full max-sm:object-cover max-sm:object-top', hasPhoto ? 'sm:object-contain' : 'object-contain opacity-70')}
        />
        {hasPhoto && (
          <button type="button" onClick={() => setIsGalleryOpen(true)} aria-label={`Open the photos of ${profile.name}`} className="absolute inset-0" />
        )}

        <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
          {hasPhoto && (
            <span className="pointer-events-none flex items-center gap-1.5 rounded-full bg-slate-950/55 px-3 py-2 text-sm font-medium text-white">
              <Square2StackIcon className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Photos: </span>
              {photos.length}
            </span>
          )}
          {!isOwn && <MoreMenu profile={profile} busy={busy} onIgnore={onIgnore} onBlock={onBlock} />}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent pt-24 text-white">
          <div className="px-5">
            {profile.photosHidden ? (
              <p className="mb-4 flex max-w-sm items-start gap-2 text-sm text-white/90">
                <LockClosedIcon className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                The photos are private. They open when {profile.name} sends you an interest or accepts yours.
              </p>
            ) : (
              !hasPhoto &&
              !isOwn &&
              !profile.isBlocked && (
                <button
                  type="button"
                  disabled={busy || profile.photoRequested}
                  onClick={onRequestPhoto}
                  className="pointer-events-auto mx-auto mb-8 block rounded-full bg-white px-5 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:text-slate-600"
                >
                  {profile.photoRequested ? 'Photo requested' : 'Request photo'}
                </button>
              )
            )}
            <MemberBadges verified={profile.verified} goldBadge={profile.goldBadge} spotlight={profile.spotlight} className="mb-2" />
            <p className="text-xs text-white/85">{lastSeenText(profile.lastActiveAt)}</p>
            <h1 className="font-display text-2xl font-semibold">
              {profile.name}
              {profile.age ? `, ${profile.age}` : ''}
            </h1>
            <p className="mt-0.5 text-sm text-white/85">ID - {profile.profileId}</p>
            {profile.profileManagedBy && (
              <p className="mt-2 border-t border-white/20 pt-2 text-sm italic text-white/85">
                Profile managed by {profile.profileManagedBy.toLowerCase()}
              </p>
            )}
          </div>
          <div className="pointer-events-auto mt-2 flex">
            {PROFILE_PARTS.map(({ key, label }, index) => (
              <button
                key={key}
                type="button"
                onClick={() => goTo(key)}
                className={cn(
                  'flex-1 border-b-[3px] px-2 pb-2.5 pt-2 text-[15px] transition hover:text-white',
                  index === 0 ? 'border-brand-500 font-semibold' : 'border-transparent text-white/85',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isGalleryOpen && <PhotoGallery name={profile.name} photos={gallery} onClose={() => setIsGalleryOpen(false)} />}
    </header>
  )
}
