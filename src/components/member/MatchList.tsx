import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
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
  /** Called near the end of the list with the number of cards removed since it was loaded */
  onLoadMore?: (removed: number) => void
}

/** What the member did here since the list was loaded. */
type CardState = { hidden?: boolean; interestSent?: boolean; superSent?: boolean; accepted?: boolean; shortlisted?: boolean }

const CardSkeleton = () => (
  <div className="flex h-[248px] animate-pulse overflow-hidden rounded-2xl bg-white shadow-sm motion-reduce:animate-none">
    <div className="w-32 bg-slate-200 sm:w-44" />
    <div className="flex-1 space-y-3 p-5">
      <div className="h-6 w-1/2 rounded bg-slate-200" />
      <div className="h-4 w-3/4 rounded bg-slate-100" />
      <div className="h-4 w-2/3 rounded bg-slate-100" />
      <div className="h-4 w-1/2 rounded bg-slate-100" />
    </div>
  </div>
)

export const EmptyState = ({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) => (
  <div className="rounded-2xl bg-white px-6 py-14 text-center shadow-sm">
    <p className="font-display text-lg font-semibold text-slate-900">{title}</p>
    {children && <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-600">{children}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

/** A scrolling list of member cards with working actions. */
export const MatchList = ({ profiles, loading, error, upgradeMessage, actions, empty, onRetry, hasMore, onLoadMore }: MatchListProps) => {
  const api = useProfileActions()
  const [states, setStates] = useState<Record<string, CardState>>({})
  const [pending, setPending] = useState<{ id: string; action: CardAction } | null>(null)
  const [superTo, setSuperTo] = useState<MatchProfile | null>(null)
  const endRef = useRef<HTMLDivElement>(null)

  const remaining = useMemo(() => profiles.filter(({ id }) => !states[id]?.hidden), [profiles, states])
  const removed = profiles.length - remaining.length

  useEffect(() => {
    if (!hasMore || !endRef.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) onLoadMore?.(removed)
      },
      { rootMargin: '900px' },
    )
    observer.observe(endRef.current)
    return () => observer.disconnect()
  }, [hasMore, onLoadMore, removed, loading])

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
    const state = states[id] ?? {}
    const shortlisted = state.shortlisted ?? profile.shortlisted

    if (action === 'super' && superTo === null) {
      setSuperTo(profile)
      return
    }

    const operations: Record<
      Exclude<CardAction, 'chat' | 'contact'>,
      { request: () => Promise<unknown>; result: CardState; message: string }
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
      setStates((current) => ({ ...current, [id]: { ...current[id], ...result } }))
      showToast(message, 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'That did not work. Please try again.', 'error')
    } finally {
      setPending(null)
      setSuperTo(null)
    }
  }

  return (
    <div className="space-y-4">
      {remaining.map((profile) => {
        const state = states[profile.id] ?? {}
        const superSent = state.superSent ?? profile.superSent
        const interestSent = state.interestSent ?? profile.sentInterest === 'new'
        const connected = state.accepted || (profile.sentInterest === 'accept' && actions.includes('interest'))
        return (
          <MatchCard
            key={profile.id}
            profile={{ ...profile, superSent, shortlisted: state.shortlisted ?? profile.shortlisted }}
            actions={connected ? ['chat', 'contact'] : actions}
            interestSent={interestSent}
            offerSuper={!connected && !superSent && (state.interestSent ?? (interestSent && actions.includes('cancel-interest')))}
            note={state.accepted ? 'You accepted this interest' : undefined}
            pending={pending?.id === profile.id ? pending.action : null}
            onAction={(action) => void perform(profile, action)}
          />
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
