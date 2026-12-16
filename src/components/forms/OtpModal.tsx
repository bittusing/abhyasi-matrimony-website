import { useEffect, useState, type FormEvent } from 'react'
import { SupportPhone } from '../../context/SiteSettingsContext'
import { Button } from '../common/Button'

const OTP_LENGTH = 6
/** The server refuses a new code sooner than this. */
const RESEND_SECONDS = 30

type OtpModalProps = {
  open: boolean
  onClose: () => void
  /** Throw an error to keep the window open and show the reason. */
  onVerify: (otp: string) => void | Promise<void>
  onResend?: () => Promise<void>
  /** Where the code was sent */
  message?: string
  initialOtp?: string
}

const OtpForm = ({ onClose, onVerify, onResend, message, initialOtp = '' }: Omit<OtpModalProps, 'open'>) => {
  const [otp, setOtp] = useState(initialOtp)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(RESEND_SECONDS)

  useEffect(() => setOtp(initialOtp), [initialOtp])

  useEffect(() => {
    if (wait === 0) return
    const timer = window.setTimeout(() => setWait(wait - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [wait])

  const run = async (task: () => void | Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await task()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That did not work. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (otp.length !== OTP_LENGTH) {
      setError(`Please enter all ${OTP_LENGTH} digits.`)
      return
    }
    void run(() => onVerify(otp))
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label="Enter OTP"
        className="w-full max-w-sm rounded-t-2xl bg-white p-6 text-center shadow-2xl sm:rounded-2xl"
      >
        <h3 className="font-display text-2xl font-semibold text-slate-900">Enter OTP</h3>
        <p className="mt-2 text-[15px] text-slate-600">{message ?? 'We have sent a 6-digit code to your mobile number.'}</p>
        <input
          autoFocus
          value={otp}
          onChange={(event) => {
            setOtp(event.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))
            setError(null)
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="6-digit code"
          aria-invalid={Boolean(error)}
          placeholder="••••••"
          className="mt-6 h-14 w-full rounded-xl border border-slate-300 pl-[0.5em] text-center text-2xl font-semibold tracking-[0.5em] text-slate-900 placeholder:text-slate-300 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
        {error && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" fullWidth disabled={busy} className="mt-5">
          {busy ? 'Please wait…' : 'Confirm'}
        </Button>
        <div className="mt-2 flex justify-between text-sm font-semibold">
          <button type="button" onClick={onClose} className="-ml-3 min-h-11 px-3 text-slate-600 hover:text-slate-900">
            Cancel
          </button>
          {onResend && (
            <button
              type="button"
              disabled={wait > 0 || busy}
              onClick={() =>
                void run(async () => {
                  await onResend()
                  setWait(RESEND_SECONDS)
                })
              }
              className="-mr-3 min-h-11 px-3 text-brand-700 hover:text-brand-600 disabled:text-slate-500"
            >
              {wait > 0 ? `Send again in ${wait}s` : 'Send again'}
            </button>
          )}
        </div>
        <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-600">
          Need help? Call or WhatsApp <SupportPhone className="font-semibold text-slate-900" />
        </p>
      </form>
    </div>
  )
}

export const OtpModal = ({ open, ...form }: OtpModalProps) => (open ? <OtpForm {...form} /> : null)
