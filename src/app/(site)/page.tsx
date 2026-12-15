import { CheckCircleIcon, HeartIcon, LockClosedIcon, ShieldCheckIcon, XCircleIcon } from '@heroicons/react/24/solid'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { BrowseTabs } from '@/components/site/BrowseTabs'
import { PLAY_STORE_URL, highlights, plans, steps } from '@/data/landing'

export const metadata: Metadata = {
  title: 'Abhyasi Matrimony - Where Values Connect, Lives Blossom',
  description:
    'Create a free profile on Abhyasi Matrimony and meet screened, like-minded brides and grooms who share your values.',
}

const icons = { shield: ShieldCheckIcon, lock: LockClosedIcon, heart: HeartIcon }

const Eyebrow = ({ children }: { children: string }) => (
  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{children}</p>
)

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-accent-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <span className="inline-flex rounded-full bg-accent-100 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-accent-800">
              Where values connect, lives blossom
            </span>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
              Find a life partner who shares <span className="text-brand-600">your values</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              Meet verified profiles from families who care about the same things you do, and start the conversation
              when you are ready.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="rounded-full bg-brand-600 px-7 py-3 text-base font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700">
                Register Now
              </Link>
              <Link href="/login" className="rounded-full bg-white px-7 py-3 text-base font-semibold text-slate-800 ring-1 ring-slate-200 transition hover:ring-brand-300">
                Login
              </Link>
            </div>
            <form action="/register" className="mt-10 grid max-w-xl grid-cols-2 gap-3 rounded-3xl bg-white p-4 shadow-floating ring-1 ring-slate-100 sm:grid-cols-4">
              <label className="col-span-1 text-xs font-medium text-slate-500">
                Looking for
                <select name="for" className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2 py-2 text-sm text-slate-800">
                  <option>Bride</option>
                  <option>Groom</option>
                </select>
              </label>
              <label className="text-xs font-medium text-slate-500">
                Age from
                <input name="from" type="number" min={18} max={70} defaultValue={24} className="mt-1 w-full rounded-xl border border-slate-200 px-2 py-2 text-sm text-slate-800" />
              </label>
              <label className="text-xs font-medium text-slate-500">
                Age to
                <input name="to" type="number" min={18} max={70} defaultValue={30} className="mt-1 w-full rounded-xl border border-slate-200 px-2 py-2 text-sm text-slate-800" />
              </label>
              <button className="col-span-2 self-end rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 sm:col-span-1">
                Get started
              </button>
            </form>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-brand-200/60 to-accent-200/60 blur-2xl" />
            <Image
              src="/homeScreenPic1.png"
              alt="A happy couple"
              width={956}
              height={909}
              priority
              className="relative aspect-square w-full rounded-[2rem] object-cover object-[85%_50%] shadow-floating"
            />
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Eyebrow>Built on trust</Eyebrow>
        <h2 className="mt-2 font-display text-3xl font-semibold">
          Bringing people <span className="text-brand-600">together</span>
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {highlights.map((h) => {
            const Icon = icons[h.icon]
            return (
              <div key={h.title} className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm transition hover:shadow-floating">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">{h.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{h.text}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* App download */}
      <section id="app" className="bg-brand-50">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-14 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold">Download the Abhyasi Matrimony app</h2>
          <p className="max-w-xl text-slate-600">Connect with your matches anytime, anywhere.</p>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 rounded-2xl bg-slate-900 px-6 py-3 text-left text-white transition hover:bg-slate-700"
          >
            <span className="text-2xl">▶</span>
            <span>
              <span className="block text-[10px] uppercase tracking-wider text-slate-300">Get it on</span>
              <span className="block text-base font-semibold leading-tight">Google Play</span>
            </span>
          </a>
        </div>
      </section>

      {/* Upcoming experiences */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Eyebrow>Meet from home</Eyebrow>
        <h2 className="mt-2 font-display text-3xl font-semibold">
          Impress them over the <span className="text-brand-600">distance</span>
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[
            ['Match Hour', 'Join an online event to meet members of your community in a short, friendly session.'],
            ['Video profiles', 'Stand out by introducing yourself in a short video and get a faster response.'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-3xl bg-gradient-to-br from-brand-50 to-accent-50 p-8">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-accent-700 ring-1 ring-accent-200">Coming soon</span>
              <h3 className="mt-4 text-xl font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Eyebrow>Three simple steps to</Eyebrow>
          <h2 className="mt-2 font-display text-3xl font-semibold">
            Find the <span className="text-brand-600">one</span> for you
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-100">
                <span className="font-display text-3xl font-semibold text-accent-500">{s.n}</span>
                <h3 className="mt-3 font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Link href="/register" className="inline-block rounded-full bg-brand-600 px-8 py-3 font-semibold text-white transition hover:bg-brand-700">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center font-display text-3xl font-semibold">
          <span className="text-brand-600">Membership</span> plans
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          Start free. Upgrade when you want more matches, more responses and direct contact.
        </p>
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8">
            <h3 className="font-display text-2xl font-semibold">Free</h3>
            <ul className="mt-6 space-y-3 text-sm">
              {plans.free.map((f) => (
                <li key={f} className="flex items-center gap-2 text-slate-800"><CheckCircleIcon className="h-5 w-5 text-brand-500" />{f}</li>
              ))}
              {plans.freeLocked.map((f) => (
                <li key={f} className="flex items-center gap-2 text-slate-400"><XCircleIcon className="h-5 w-5" />{f}</li>
              ))}
            </ul>
            <Link href="/register" className="mt-8 block rounded-full bg-brand-600 py-3 text-center font-semibold text-white hover:bg-brand-700">Register Free</Link>
          </div>
          <div className="rounded-3xl bg-brand-600 p-8 text-white shadow-xl shadow-brand-600/20">
            <h3 className="font-display text-2xl font-semibold">Paid</h3>
            <ul className="mt-6 space-y-3 text-sm">
              {plans.paid.map((f) => (
                <li key={f} className="flex items-center gap-2"><CheckCircleIcon className="h-5 w-5 text-accent-300" />{f}</li>
              ))}
            </ul>
            <Link href="/register" className="mt-8 block rounded-full bg-white py-3 text-center font-semibold text-brand-700 hover:bg-brand-50">Browse membership plans</Link>
          </div>
        </div>
      </section>

      {/* Browse */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <Eyebrow>Browse</Eyebrow>
            <h2 className="mt-2 font-display text-3xl font-semibold">
              <span className="text-brand-600">Matrimonial</span> profiles by
            </h2>
          </div>
          <BrowseTabs />
        </div>
      </section>
    </>
  )
}
