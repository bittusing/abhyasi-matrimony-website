import { CheckIcon, MinusIcon } from '@heroicons/react/24/solid'
import type { MembershipPlan, PlanBenefit } from '../../types/membership'
import { cn } from '../../lib/cn'

type MembershipPlanCardProps = {
  plan: MembershipPlan
  /** Every benefit offered by any plan, so that the cards can be compared line by line */
  allBenefits: PlanBenefit[]
  ctaLabel: string
  onChoose: (planId: string) => void
  isPending: boolean
  disabled: boolean
}

export const formatPrice = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: Number.isInteger(amount) ? 0 : 2 }).format(amount)

export const MembershipPlanCard = ({ plan, allBenefits, ctaLabel, onChoose, isPending, disabled }: MembershipPlanCardProps) => {
  const isFree = plan.membershipAmount === 0
  return (
  <article
    className={cn(
      'relative flex flex-col rounded-2xl border bg-white p-5',
      plan.isPopular ? 'border-accent-400 shadow-md' : 'border-slate-200 shadow-sm',
    )}
  >
    {plan.isPopular && (
      <span className="absolute -top-3 left-5 rounded-full bg-accent-300 px-3 py-1 text-xs font-semibold text-accent-900">
        Most popular
      </span>
    )}
    <h3 className="font-display text-2xl font-semibold text-slate-900">{plan.planName}</h3>
    <p className="mt-1 text-sm text-slate-600">
      {plan.duration} {plan.duration === 1 ? 'month' : 'months'}
    </p>
    <p className="mt-4 text-3xl font-bold text-slate-900">{isFree ? 'Free' : formatPrice(plan.membershipAmount, plan.currency)}</p>
    <p className="mt-1 min-h-5 text-sm text-slate-600">
      {isFree
          ? 'No payment needed'
          : plan.duration > 1 &&
            `${formatPrice(Math.round(plan.membershipAmount / plan.duration), plan.currency)} per month`}
    </p>

    <ul className="mt-6 flex-1 space-y-3 text-sm">
      {allBenefits.map(({ key, label }) => {
        const benefit = plan.benefits.find((item) => item.key === key)
        return (
          <li key={key} className={cn('flex items-center gap-3', benefit ? 'text-slate-800' : 'text-slate-400')}>
            {benefit ? (
              <CheckIcon className="h-4 w-4 flex-shrink-0 text-emerald-600" aria-label="Included" />
            ) : (
              <MinusIcon className="h-4 w-4 flex-shrink-0" aria-label="Not included" />
            )}
            <span>
              {benefit?.total && <strong className="font-semibold">{benefit.total} </strong>}
              {label}
            </span>
          </li>
        )
      })}
    </ul>

    <button
      type="button"
      onClick={() => onChoose(plan._id)}
      disabled={disabled}
      className={cn(
        'mt-6 w-full rounded-full px-6 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
        plan.isPopular
          ? 'bg-brand-600 text-white hover:bg-brand-500'
          : 'border border-brand-600 text-brand-700 hover:bg-brand-50',
      )}
    >
      {isPending ? (isFree ? 'Starting your plan…' : 'Opening payment…') : ctaLabel}
    </button>
  </article>
)
}
