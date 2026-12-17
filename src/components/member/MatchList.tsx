import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { CardChange } from '@/lib/openList'
import { useProfileActions } from '../../hooks/useProfileActions'
import type { MatchProfile } from '../../types/match'
import { showToast } from '../../utils/toast'
import { Button } from '../common/Button'
import { MatchCard, type CardAction } from './MatchCard'
import { SuperInterestDialog } from './SpendDialog'
import { UpgradeCard } from './UpgradeCard'

type MatchListProps = {
  profiles: MatchProfile[]
  loading?: boolean
  error?: string | null
  upgradeMessage?: string | null
  actions: CardAction[]
  empty: ReactNode
  onRetry?: () => void
  /** More profiles can be loaded */
  hasMore?: boolean
  /** Called near the end of the list */
  onLoadMore?: () => void
  /** What the member did here since the list was loaded, by profile */
  changes: Record<string, CardChange>
  onChange: (id: string, change: CardChange) => void
  /** Start at this profile: the member comes back from it */
  scrollTo?: string
  /** Other things shown between the cards. `after`: how many cards come before it */
  between?: Array<{ after: number; content: ReactNode }>
}

const CardSkeleton = () => (
  <div className="flex h-[224px] animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white motion-reduce:animate-none">
    <div className="w-32 bg-slate-200 sm:w-[168px]" />
    <div className="flex-1 space-y-3 p-5">
      <div className="h-6 w-1/2 rounded bg-slate-200" />
      <div className="h-4 w-3/4 rounded bg-slate-100" />
      <div className="h-4 w-2/3 rounded bg-slate-100" />
      <div className="h-4 w-1/2 rounded bg-slate-100" />
    </div>
  </div>
)

export const EmptyState = ({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) => (
  <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
    <p className="font-display text-lg font-semibold text-slate-900">{title}</p>
    {children && <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-600">{children}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

/** A scrolling list of member cards with working actions. */
export const MatchList = ({
  profiles,
  loading,
  error,
  upgradeMessage,
  actions,
  empty,
  onRetry,
  hasMore,
  onLoadMore,
  changes,
  onChange,
  scrollTo,
  between = [],
}: MatchListProps) => {
  const api = useProfileActions()
  const [pending, setPending] = useState<{ id: string; action: CardAction } | null>(null)
  const [superTo, setSuperTo] = useState<MatchProfile | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const remaining = useMemo(() => profiles.filter(({ id }) => !changes[id]?.hidden), [profiles, changes])

  useLayoutEffect(() => {
    if (!scrollTo) return
    const show = () => listRef.current?.querySelector(`[data-profile="${CSS.escape(scrollTo)}"]`)?.scrollIntoView({ block: 'center' })
    show()
    // Once more after the browser has restored its own scroll position
    const frame = window.requestAnimationFrame(() => window.requestAnimationFrame(show))
    return () => window.cancelAnimationFrame(frame)
  }, [scrollTo])

  useEffect(() => {
    if (!hasMore || !endRef.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onLoadMore?.()
      },
      { rootMargin: '900px' },
    )
    observer.observe(endRef.current)
    return () => observer.disconnect()
  }, [hasMore, onLoadMore, loading])

  if (loading) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading profiles">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    )
  }
  if (upgradeMessage) return <UpgradeCard message={upgradeMessage} />
  if (error) {
    return (
      <EmptyState title="We could not load these profiles" action={onRetry && <Button onClick={onRetry}>Try again</Button>}>
        {error}
      </EmptyState>
    )
  }
  if (remaining.length === 0 && !hasMore) return <>{empty}</>

  const perform = async (profile: MatchProfile, action: CardAction) => {
    const { id } = profile
    const state = changes[id] ?? {}
    const shortlisted = state.shortlisted ?? profile.shortlisted

    if (action === 'super' && superTo === null) {
      setSuperTo(profile)
      return
    }

    const operations: Record<
      Exclude<CardAction, 'chat' | 'contact'>,
      { request: () => Promise<unknown>; result: CardChange; message: string }
    > = {
      interest: (state.interestSent ?? profile.sentInterest === 'new')
        ? { request: () => api.unsendInterest(id), result: { interestSent: false, superSent: false }, message: 'Interest cancelled.' }
        : {
            request: () => api.sendInterest(id),
            result: { interestSent: true },
            message: `Interest sent to ${profile.name}.`,
          },
      super: {
        request: () => api.sendSuperInterest(id),
        result: { interestSent: true, superSent: true },
        message: `Super Interest sent to ${profile.name}.`,
      },
      'stop-sharing': {
        request: () => api.shareContact(id, false),
        result: { hidden: true },
        message: `${profile.name} can no longer see your contact details.`,
      },
      'request-photo': {
        request: () => api.requestPhoto(id),
        result: { photoRequested: true },
        message: `We have told ${profile.name} that you would like to see a photo.`,
      },
      'cancel-interest': {
        request: () => api.unsendInterest(id),
        result: { hidden: true },
        message: 'Interest cancelled.',
      },
      shortlist: shortlisted
        ? { request: () => api.unshortlistProfile(id), result: { shortlisted: false }, message: 'Removed from shortlist.' }
        : { request: () => api.shortlistProfile(id), result: { shortlisted: true }, message: 'Added to shortlist.' },
      ignore: {
        request: () => api.ignoreProfile(id),
        result: { hidden: true },
        message: `${profile.name} will not be shown again. You can undo this in Activity, under Ignored.`,
      },
      accept: {
        request: () => api.acceptInterest(id),
        result: { accepted: true },
        message: `You accepted ${profile.name}'s interest.`,
      },
      'accept-again': {
        request: () => api.acceptInterest(id),
        result: { accepted: true },
        message: `You accepted ${profile.name}'s interest.`,
      },
      decline: { request: () => api.declineInterest(id), result: { hidden: true }, message: 'Interest declined.' },
      unignore: {
        request: () => api.unignoreProfile(id),
        result: { hidden: true },
        message: `${profile.name} will be shown in matches again.`,
      },
      unblock: { request: () => api.unblockProfile(id), result: { hidden: true }, message: `${profile.name} is unblocked.` },
    }
    if (action === 'chat' || action === 'contact') return
    const { request, result, message } = operations[action]

    setPending({ id, action })
    try {
      await request()
      onChange(id, result)
      showToast(message, 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'That did not work. Please try again.', 'error')
    } finally {
      setPending(null)
      setSuperTo(null)
    }
  }

  return (
    <div ref={listRef} className="space-y-4">
      {remaining.map((profile, index) => {
        const state = changes[profile.id] ?? {}
        const others = between.filter(({ after }) => after === index + 1 || (after > index + 1 && index === remaining.length - 1 && !hasMore))
        const superSent = state.superSent ?? profile.superSent
        const interestSent = state.interestSent ?? profile.sentInterest === 'new'
        const canStart = actions.includes('interest')
        const connected = state.accepted || (canStart && (profile.sentInterest === 'accept' || profile.receivedInterest === 'accept'))
        const isWaiting = canStart && profile.receivedInterest === 'new'
        return (
          <Fragment key={profile.id}>
            <MatchCard
              profile={{
                ...profile,
                superSent,
                shortlisted: state.shortlisted ?? profile.shortlisted,
                photoRequested: state.photoRequested ?? profile.photoRequested,
              }}
              actions={connected ? ['chat', 'contact'] : isWaiting ? ['accept', 'decline', 'shortlist', 'chat'] : actions}
              interestSent={interestSent}
              offerSuper={!connected && !superSent && (state.interestSent ?? (interestSent && actions.includes('cancel-interest')))}
              note={state.accepted ? 'You accepted this interest' : isWaiting ? 'Has sent you an interest' : undefined}
              pending={pending?.id === profile.id ? pending.action : null}
              onAction={(action) => void perform(profile, action)}
            />
            {others.map(({ after, content }) => (
              <Fragment key={after}>{content}</Fragment>
            ))}
          </Fragment>
        )
      })}
      {hasMore && (
        <div ref={endRef} role="status" aria-label="Loading more profiles">
          <CardSkeleton />
        </div>
      )}
      {superTo && (
        <SuperInterestDialog
          open
          name={superTo.name}
          busy={pending?.action === 'super'}
          onCancel={() => setSuperTo(null)}
          onConfirm={() => void perform(superTo, 'super')}
        />
      )}
    </div>
  )
}
