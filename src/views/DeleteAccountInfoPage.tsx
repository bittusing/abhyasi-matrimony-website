import { useSyncExternalStore } from 'react'
import { Link } from '@/lib/router'
import { readToken } from '@/lib/session'
import { SupportEmail } from '../context/SiteSettingsContext'

const DELETE_PATH = '/settings/delete'

const removed = [
  'Your profile: personal, family, career, lifestyle and horoscope details, your About me text and prompts, and your partner preference.',
  'Your photos, your ID proof and the ID and selfie sent for the Gold Badge, which are also removed from our file storage.',
  'Interests you sent and received, your chats with other members, your shortlists and profile visits, and your notifications.',
  'Your login: your phone number and password no longer work.',
]

const kept = [
  'A record of the account (name, phone number, email and the profile details you gave, without photos) and the reason you chose for leaving. Only Abhyasi Matrimony staff can see it, and it is used to handle complaints and stop misuse. Write to us if you want this record removed too.',
  'Payment records (amount, date and Razorpay payment number) for any plan or pack you bought, as the law requires us to keep accounts.',
  'Feedback and success stories you sent us.',
]

/** Has this browser a member signed in? Read without an effect, so the page never flickers. */
const useSignedIn = () =>
  useSyncExternalStore(
    () => () => {},
    () => Boolean(readToken()),
    () => false,
  )

/** Public page for app stores: how a member deletes the account, and what happens to the data. */
export const DeleteAccountInfoPage = () => {
  const signedIn = useSignedIn()
  const target = signedIn ? DELETE_PATH : `/login?next=${encodeURIComponent(DELETE_PATH)}`

  return (
    <article className="space-y-8 text-slate-700">
      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Abhyasi Matrimony</p>
        <h1 className="font-display text-3xl font-semibold text-slate-900 sm:text-4xl">Delete your account</h1>
        <p className="max-w-2xl text-base leading-relaxed">
          You can delete your Abhyasi Matrimony account yourself at any time, from the app or from this website. Deleting
          is permanent: your profile disappears from search and matches at once, and it cannot be brought back.
        </p>
      </header>

      <section className="rounded-2xl border border-brand-100 bg-brand-50/60 p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Delete it now</h2>
        <p className="mt-1 text-sm">
          {signedIn
            ? 'You are logged in. Choose a reason on the next page and confirm.'
            : 'Log in with the phone number and password of the account. You then choose a reason and confirm.'}
        </p>
        <Link
          to={target}
          className="mt-4 inline-flex items-center justify-center rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          {signedIn ? 'Delete my account' : 'Log in to delete my account'}
        </Link>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-900">Other ways</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>
            <b>In the app:</b> tap your photo at the top left, then <b>Account &amp; Settings</b>, <b>Hide/Delete Profile</b> and{' '}
            <b>Delete Profile</b>. Choose a reason and confirm.
          </li>
          <li>
            <b>On the website:</b> log in, open the account menu (your photo, at the top right), then choose{' '}
            <b>Delete profile</b>.
          </li>
          <li>
            <b>Cannot log in?</b> Write to <SupportEmail className="font-semibold text-brand-700 underline" /> from the email
            address of the account, or give the phone number of the account. We check that the account is yours and delete it
            for you.
          </li>
        </ol>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Deleted at once</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            {removed.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-slate-200 p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">Kept</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            {kept.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <p className="text-sm">
        Only need a break? In the app, <b>Hide/Delete Profile</b> also lets you hide your profile for 7, 15 or 30 days:
        nothing is deleted, and it shows again by itself. Read our{' '}
        <Link to="/privacy-policy" className="font-semibold text-brand-700 underline">
          Privacy Policy
        </Link>{' '}
        to see how we use your data.
      </p>
    </article>
  )
}
