import { useNavigate } from '@/lib/router'
import { useMyMembership } from '../../hooks/useMemberships'
import { ConfirmModal } from '../forms/ConfirmModal'

type SpendDialogProps = {
  open: boolean
  /** Key of the plan feature this uses, e.g. `superInterests` */
  feature: string
  title: string
  /** What happens. `left` is how many are left in the plan; undefined for features without a number */
  description: (left?: number) => string
  confirmLabel: string
  /** Shown when the plan does not include the feature or none is left */
  without: { title: string; description: string }
  busy?: boolean
  onCancel: () => void
  onConfirm: () => void
}

/** Asks before something from the member's plan is used, and offers the plans when there is nothing to use. */
export const SpendDialog = ({ open, feature, title, description, confirmLabel, without, busy, onCancel, onConfirm }: SpendDialogProps) => {
  const navigate = useNavigate()
  const { membership, isLoading } = useMyMembership(open)
  const benefit = membership?.benefits.find(({ key }) => key === feature)
  const allowed = benefit && (benefit.type === 'flag' || (benefit.remaining ?? 0) > 0)

  if (isLoading || busy) {
    return <ConfirmModal open={open} title={title} description={busy ? 'Saving…' : 'Checking your plan…'} confirmLabel="Please wait…" onCancel={onCancel} onConfirm={() => undefined} />
  }
  return allowed ? (
    <ConfirmModal open={open} title={title} description={description(benefit.remaining)} confirmLabel={confirmLabel} onCancel={onCancel} onConfirm={onConfirm} />
  ) : (
    <ConfirmModal
      open={open}
      title={benefit ? 'You have used all of these in your plan' : without.title}
      description={without.description}
      confirmLabel="View plans"
      onCancel={onCancel}
      onConfirm={() => navigate('/membership')}
    />
  )
}

/** Confirms a Super Interest, from a card or from a profile. */
export const SuperInterestDialog = ({ name, ...dialog }: { name: string; open: boolean; busy?: boolean; onCancel: () => void; onConfirm: () => void }) => (
  <SpendDialog
    {...dialog}
    feature="superInterests"
    title={`Send ${name} a Super Interest?`}
    description={(left) =>
      `Your interest is shown at the top of their list with a special badge. This uses 1 of your ${left} Super Interests. It is not given back if you cancel the interest later.`
    }
    confirmLabel="Send"
    without={{ title: 'Super Interest is part of a plan', description: 'With a plan your interest can be shown first, with a special badge.' }}
  />
)
