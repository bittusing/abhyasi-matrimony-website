import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { GiftIcon, HeartIcon, SparklesIcon, StarIcon, XMarkIcon } from '@heroicons/react/24/solid'
import { useAddonPayment } from '../../hooks/useAddonPacks'
import { cn } from '../../lib/cn'
import type { AddonBalances, AddonPack } from '../../types/membership'

/** How each kind of pack looks. Unknown kinds get a neutral look. */
const LOOKS: Record<string, { label: string; Icon: typeof GiftIcon; circle: string }> = {
  kundli: { label: 'Kundli Milan', Icon: StarIcon, circle: 'bg-violet-100 text-violet-600' },
  spotlight: { label: 'Spotlight', Icon: SparklesIcon, circle: 'bg-orange-100 text-orange-500' },
  superInterest: { label: 'Super Interests', Icon: HeartIcon, circle: 'bg-pink-100 text-pink-500' },
}
const lookOf = (type: string) => LOOKS[type] || { label: 'Pack', Icon: GiftIcon, circle: 'bg-slate-100 text-slate-600' }

const LEFT: [keyof AddonBalances, string][] = [
  ['spotlights', 'Spotlights'],
  ['kundliMatches', 'Kundli matches'],
  ['superInterests', 'Super interests'],
]

/** ₹338 for members in India, $10 for members abroad (the server prices each pack in the member's currency). */
const priceOf = ({ price, currency }: AddonPack) => {
  const code = currency || 'INR'
  return new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: code, maximumFractionDigits: Number.isInteger(price) ? 0 : 2 }).format(price)
}

type PackDialogProps = { pack: AddonPack; busy: boolean; onClose: () => void; onPay: () => void }

/** What the member gets for the pack, before the payment opens. */
const PackDialog = ({ pack, busy, onClose, onPay }: PackDialogProps) => {
  const { label, Icon, circle } = lookOf(pack.type)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && !busy && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onClose])

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={() => !busy && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pack-dialog-title"
        className="relative w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" onClick={onClose} disabled={busy} aria-label="Close" className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <XMarkIcon className="h-5 w-5" />
        </button>
        <span className={cn('mx-auto flex h-16 w-16 items-center justify-center rounded-full', circle)}>
          <Icon className="h-8 w-8" aria-hidden />
        </span>
        <p className="mt-4 text-center text-xs font-semibold uppercase tracking-widest text-slate-500">Here&apos;s what you&apos;ll get</p>
        <div className="mt-3 rounded-2xl border border-orange-100 p-5 text-center">
          <h3 id="pack-dialog-title" className="font-display text-2xl font-semibold text-slate-900">
            {pack.title} <span className="text-lg font-medium text-slate-500">/ {priceOf(pack)}</span>
          </h3>
          {pack.description && <p className="mt-2 text-sm text-slate-600">{pack.description}</p>}
          <p className="mt-3 text-xs text-slate-500">{label} pack · paid once, added to your account straight away</p>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onPay}
          disabled={busy}
          className="mt-6 w-full rounded-full bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? 'Opening payment…' : 'Continue to make payment'}
        </button>
        <p className="mt-3 text-center text-xs text-slate-500">Secure payment by Razorpay: UPI, cards, net banking and wallets.</p>
      </div>
    </div>,
    document.body,
  )
}

type MiniPacksProps = { packs: AddonPack[]; balances: AddonBalances; onBought?: () => void }

/** Packs bought on their own, below the plans, like "Other mini packs" on Jeevansathi. */
export const MiniPacks = ({ packs, balances, onBought }: MiniPacksProps) => {
  const { buy, buyingId } = useAddonPayment()
  const [chosen, setChosen] = useState<AddonPack | null>(null)
  if (packs.length === 0) return null

  const left = LEFT.filter(([key]) => typeof balances[key] === 'number')
  return (
    <section aria-labelledby="mini-packs-heading">
      <h2 id="mini-packs-heading" className="font-display text-2xl font-semibold text-slate-900">
        Other mini packs
      </h2>
      <p className="mt-1 text-sm text-slate-600">Buy only what you need. No plan needed, paid once.</p>
      {left.length > 0 && (
        <p className="mt-3 text-sm text-slate-700">
          <span className="font-semibold">Left now: </span>
          {left.map(([key, label]) => `${balances[key]} ${label}`).join(' · ')}
        </p>
      )}
      <ul className={cn('mt-5 grid gap-4', packs.length >= 3 ? 'sm:grid-cols-3' : packs.length === 2 ? 'sm:grid-cols-2' : 'max-w-sm')}>
        {packs.map((pack) => {
          const { Icon, circle } = lookOf(pack.type)
          return (
            <li key={pack._id}>
              <button
                type="button"
                onClick={() => setChosen(pack)}
                className="flex h-full w-full flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-brand-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className={cn('flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full', circle)}>
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <span className="whitespace-nowrap text-xl font-bold text-slate-900">{priceOf(pack)}</span>
                </span>
                <span className="mt-4 text-lg font-semibold leading-snug text-slate-900">{pack.title}</span>
                {pack.description && <span className="mt-1 block text-sm text-slate-600">{pack.description}</span>}
                <span className="mt-auto block pt-4 text-sm font-semibold text-brand-700">Buy now →</span>
              </button>
            </li>
          )
        })}
      </ul>
      {chosen && (
        <PackDialog
          pack={chosen}
          busy={buyingId === chosen._id}
          onClose={() => setChosen(null)}
          onPay={() =>
            void buy(chosen, () => {
              setChosen(null)
              onBought?.()
            })
          }
        />
      )}
    </section>
  )
}
