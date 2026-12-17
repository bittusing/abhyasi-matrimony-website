import type { ReactNode } from 'react'

const STEP_COUNT = 6

type RegistrationStepProps = {
  step: number
  title: string
  subtitle: string
  children: ReactNode
}

/** Frame shared by all registration steps: logo, progress, heading and the step's own form. */
export const RegistrationStep = ({ step, title, subtitle, children }: RegistrationStepProps) => (
  <div className="min-h-screen bg-slate-100 pb-12">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-2xl items-center justify-between px-4">
        <span className="flex items-center gap-2.5">
          <img src="/logo.png" alt="" className="h-9 w-9 rounded-lg object-cover" />
          <span className="font-display text-lg font-semibold text-brand-800">Abhyasi Matrimony</span>
        </span>
        <span className="text-sm text-slate-600">
          Step {step} of {STEP_COUNT}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Registration progress"
        aria-valuemin={0}
        aria-valuemax={STEP_COUNT}
        aria-valuenow={step}
        className="h-1 bg-slate-200"
      >
        <div className="h-full bg-brand-600" style={{ width: `${(step / STEP_COUNT) * 100}%` }} />
      </div>
    </header>
    <main className="mx-auto max-w-2xl px-4 pt-8">
      <h1 className="font-display text-2xl font-semibold text-slate-900 sm:text-3xl">{title}</h1>
      <p className="mt-1 text-[15px] text-slate-600">{subtitle}</p>
      {children}
    </main>
  </div>
)
