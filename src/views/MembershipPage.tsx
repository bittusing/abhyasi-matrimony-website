import { useMemo, useState } from 'react'
import { MembershipPlanCard } from '../components/member/MembershipPlanCard'
import { MyPlanCard } from '../components/member/MyPlanCard'
import { useMemberships } from '../hooks/useMemberships'
import { usePayment } from '../hooks/usePayment'
import type { MembershipPlan, PlanBenefit } from '../types/membership'

const Skeleton = () => (
  <div className="grid gap-3 md:grid-cols-3" aria-label="Loading plans">
    {[0, 1, 2].map((index) => (
      <div key={index} className="h-96 animate-pulse rounded-2xl bg-slate-200" />
    ))}
  </div>
)

export const MembershipPage = () => {
  const { plans, myMembership, isLoading, error, refetch } = useMemberships()
  const { processPayment, isProcessing } = usePayment()
  const [chosenPlanId, setChosenPlanId] = useState<string | null>(null)

  // Union of all benefits, taken from the fullest plan first so that shared ones stay on top.
  const allBenefits = useMemo(() => {
    const byKey = new Map<string, PlanBenefit>()
    ;[...plans]
      .sort((a, b) => b.benefits.length - a.benefits.length)
      .forEach((plan) => plan.benefits.forEach((benefit) => byKey.has(benefit.key) || byKey.set(benefit.key, benefit)))
    return [...byKey.values()]
  }, [plans])

  const allFree = plans.length > 0 && plans.every(({ membershipAmount }) => membershipAmount === 0)
  // A free plan starts only when no other plan is running.
  const ctaLabel = ({ planName, membershipAmount }: MembershipPlan) =>
    membershipAmount === 0
      ? myMembership
        ? 'Available when this plan ends'
        : 'Start for free'
      : `${myMembership ? 'Add' : 'Get'} ${planName}`

  const handleChoose = (planId: string) => {
    setChosenPlanId(planId)
    void processPayment(planId, refetch)
  }

  // Keep the page in place while data is refreshed after a payment.
  if (isLoading && plans.length === 0) return <Skeleton />

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-brand-200 bg-brand-50 p-8 text-center">
        <p className="text-base font-medium text-brand-800">{error}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {myMembership ? (
        <MyPlanCard membership={myMembership} />
      ) : (
        <header className="rounded-2xl bg-brand-800 p-6 text-white sm:p-8">
          <h1 className="max-w-2xl font-display text-3xl font-semibold sm:text-[34px] sm:leading-tight">
            Talk directly to the people you like
          </h1>
          <p className="mt-3 max-w-xl text-base text-white/85">
            {allFree
              ? 'Every plan is free right now. Choose one to see contact details and start the conversation yourself.'
              : 'You can search, send interests and reply to messages for free. A plan lets you see contact details and start the conversation yourself.'}
          </p>
        </header>
      )}

      <section aria-labelledby="plans-heading">
        <h2 id="plans-heading" className="font-display text-2xl font-semibold text-slate-900">
          {!myMembership ? 'Choose a plan' : allFree ? 'All plans' : 'Extend or upgrade'}
        </h2>
        {myMembership && (
          <p className="mt-1 text-sm text-slate-600">
            {allFree
              ? 'You can start the next free plan when your current one ends.'
              : 'A new plan is added to your current one, so your remaining days and contact views are kept.'}
          </p>
        )}
        {plans.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            No plans are on sale right now. Please check again later.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-3 md:gap-3">
            {plans.map((plan) => (
              <MembershipPlanCard
                key={plan._id}
                plan={plan}
                allBenefits={allBenefits}
                ctaLabel={ctaLabel(plan)}
                onChoose={handleChoose}
                isPending={isProcessing && chosenPlanId === plan._id}
                disabled={isProcessing || (Boolean(myMembership) && plan.membershipAmount === 0)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
