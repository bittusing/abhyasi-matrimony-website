import { SupportEmail, SupportPhone } from '../context/SiteSettingsContext'

export const HelpCenterPage = () => {
  return (
    <section className="space-y-8">
      <div className="overflow-hidden rounded-2xl bg-white p-5 shadow-sm sm:p-6 sm:p-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex-1 space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-pink-600">Need help?</p>
              <h1 className="mt-2 font-display text-2xl font-semibold text-slate-900 sm:text-3xl">
                Dedicated support for every member
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Reach out anytime for profile assistance, safety concerns, or billing queries. Our
                support desk is available 7 days a week.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">Phone</p>
                <SupportPhone className="text-base font-semibold text-slate-900 transition hover:text-brand-600 sm:text-lg" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-500">Email</p>
                <SupportEmail className="break-words text-base font-semibold text-slate-900 transition hover:text-brand-600 sm:text-lg" />
              </div>
            </div>
          </div>

          <div className="flex-1">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-3">
              <img
                src="/flat-customer-support.png"
                alt="Customer support illustration"
                className="h-auto max-h-80 w-full rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

