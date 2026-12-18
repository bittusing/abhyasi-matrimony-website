import { CheckIcon } from '@heroicons/react/24/solid'
import type { MembershipPlan } from '../../types/membership'
import { formatPrice } from './MembershipPlanCard'

type SinglePlanCardProps = {
  plan: MembershipPlan
  ctaLabel: string
  onChoose: (planId: string) => void
  isPending: boolean
  disabled: boolean
}

/** The only plan on sale, shown wide: price and button on one side, everything it includes on the other. */
export const SinglePlanCard = ({ plan, ctaLabel, onChoose, isPending, disabled }: SinglePlanCardProps) => {
  const isFree = plan.membershipAmount === 0
  const months = `${plan.duration} ${plan.duration === 1 ? 'month' : 'months'}`
  return (
    <article className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-[minmax(0,320px)_1fr]">
      <div className="flex flex-col bg-brand-50 p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">{isFree ? 'Free membership' : 'Membership'}</p>
        <h3 className="mt-2 font-display text-3xl font-semibold text-slate-900">{plan.planName}</h3>
        <p className="mt-5 text-4xl font-bold text-slate-900">{isFree ? 'Free' : formatPrice(plan.membershipAmount, plan.currency)}</p>
        <p className="mt-1 text-sm text-slate-600">
          {isFree
            ? plan.duration === 1
              ? 'For a month at a time. Start it again whenever it ends.'
              : `For ${months}, no payment needed.`
            : `For ${months}`}
        </p>
        <button
          type="button"
          onClick={() => onChoose(plan._id)}
          disabled={disabled}
          className="mt-6 w-full rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60 md:mt-auto"
        >
          {isPending ? (isFree ? 'Starting your plan…' : 'Opening payment…') : ctaLabel}
        </button>
      </div>
      <div className="p-6 sm:p-8">
        <h4 className="text-xs font-semibold uppercase tracking-widest text-slate-500">{plan.duration === 1 ? 'Every month you get' : 'What you get'}</h4>
        <ul className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          {plan.benefits.map(({ key, label, total }) => (
            <li key={key} className="flex items-start gap-3 text-slate-800">
              <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" aria-hidden />
              <span>
                {total ? <strong className="font-semibold">{total} </strong> : null}
                {label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
