import { useState } from 'react'
import { BoltIcon } from '@heroicons/react/24/solid'
import { useMember } from '../../context/MemberContext'
import { useApiClient } from '../../hooks/useApiClient'
import { showToast } from '../../utils/toast'
import { Button } from '../common/Button'
import { SpendDialog } from './SpendDialog'

const formatEnd = (date: Date) =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(date)

/** Puts the member first in other members' matches for 24 hours. */
export const SpotlightCard = () => {
  const { post } = useApiClient()
  const { member, refreshMember } = useMember()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const until = member.spotlightUntil ? new Date(member.spotlightUntil) : null
  const running = until !== null && until > new Date()

  const start = async () => {
    setBusy(true)
    try {
      await post<object, unknown>('dashboard/spotlight', {})
      await refreshMember()
      showToast('You are in the spotlight for 24 hours.', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'That did not work. Please try again.', 'error')
    } finally {
      setBusy(false)
      setOpen(false)
    }
  }

  return (
    <section className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
      <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-accent-100 text-accent-700">
        <BoltIcon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="min-w-[180px] flex-1">
        <h2 className="font-semibold text-slate-900">{running ? 'You are in the spotlight' : 'Spotlight'}</h2>
        <p className="text-sm text-slate-600">
          {running
            ? `Your matches see your profile first until ${formatEnd(until)}.`
            : 'Let your matches see your profile first for 24 hours.'}
        </p>
      </div>
      {!running && (
        <Button className="max-[400px]:w-full" onClick={() => setOpen(true)}>
          Start
        </Button>
      )}
      <SpendDialog
        open={open}
        busy={busy}
        feature="spotlights"
        title="Start your spotlight now?"
        description={(left) => `For the next 24 hours your profile is at the top of your matches' lists. This uses 1 of your ${left} spotlights.`}
        confirmLabel="Start"
        without={{ title: 'Spotlight is part of a plan', description: 'With a plan your matches can see your profile first for 24 hours.' }}
        onCancel={() => !busy && setOpen(false)}
        onConfirm={() => void start()}
      />
    </section>
  )
}
