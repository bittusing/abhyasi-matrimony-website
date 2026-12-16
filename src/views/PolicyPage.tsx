import { SupportEmail, SupportPhone } from '../context/SiteSettingsContext'

const policies = [
  {
    title: 'Your data',
    body: 'Your phone number and email stay hidden until a member opens them with their plan. The ID proof that you upload is seen only by our verification team.',
  },
  {
    title: 'Profile verification',
    body: 'Our team checks every new profile and its Heartfulness ID before other members can see it. Members in India can also verify with Aadhaar and get a Verified badge.',
  },
  {
    title: 'Plans and payments',
    body: 'Registering, searching and sending interests is free. The price of every plan is shown before you choose it, and nothing is charged for a free plan.',
  },
  {
    title: 'Respect for each other',
    body: 'Abhyasi Matrimony is only for people who want to marry. Harassment, false information and requests for money are not allowed, and such profiles are removed.',
  },
  {
    title: 'You are in control',
    body: 'You can ignore or block any member, edit your profile whenever you like, and delete your account from the menu.',
  },
  {
    title: 'Stay safe',
    body: 'Meet in a public place, tell your family, and never send money to someone you met here. Tell us about anything that worries you.',
  },
]

export const PolicyPage = () => (
  <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
    <h1 className="text-center font-display text-4xl font-semibold text-slate-900">Policies and safety</h1>
    <p className="mx-auto mt-4 max-w-2xl text-center text-slate-600">
      How we keep Abhyasi Matrimony safe and respectful for every family.
    </p>
    <div className="mt-10 grid gap-5 md:grid-cols-2">
      {policies.map((policy) => (
        <article key={policy.title} className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">{policy.title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{policy.body}</p>
        </article>
      ))}
    </div>
    <p className="mt-10 text-center text-slate-600">
      Questions or a problem to report? Write to <SupportEmail className="font-semibold text-brand-700" /> or call{' '}
      <SupportPhone className="font-semibold text-brand-700" />.
    </p>
  </section>
)
