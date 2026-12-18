import { useState, type ChangeEvent, type FormEvent } from 'react'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { PASSWORD_HINT, passwordProblem } from '@/lib/password'
import { Link, useNavigate } from '@/lib/router'
import { Button } from '../components/common/Button'
import { AuthLayout } from '../components/forms/AuthLayout'
import { OtpModal } from '../components/forms/OtpModal'
import { PasswordInput } from '../components/forms/PasswordInput'
import { SelectModal } from '../components/forms/SelectModal'
import { TextInput } from '../components/forms/TextInput'
import { COUNTRY_CODES } from '../data/countryCodes'
import { useApiClient } from '../hooks/useApiClient'

type OtpResponse = {
  message?: string
  /** Sent back only for numbers outside India, where our SMS does not reach */
  otp?: string | number
}

const codeLabel = ({ label, value }: (typeof COUNTRY_CODES)[number]) => `${label} ${value}`

export const RegisterPage = () => {
  const { post } = useApiClient()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', repeated: '', agree: false })
  const [countryCode, setCountryCode] = useState('+91')
  const [choosingCode, setChoosingCode] = useState(false)
  const [otpOpen, setOtpOpen] = useState(false)
  const [receivedOtp, setReceivedOtp] = useState('')
  /** The number is checked once, even when the email has to be corrected afterwards */
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const field = (name: 'name' | 'email' | 'password' | 'repeated') => ({
    value: form[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: event.target.value }),
  })

  const sendOtp = async () => {
    const { otp } = await post<{ phoneNumber: string; extension: string }, OtpResponse>('auth/generateOtp', {
      phoneNumber: form.phone,
      extension: countryCode,
    })
    setReceivedOtp(countryCode !== '+91' && otp ? String(otp) : '')
    setOtpOpen(true)
  }

  const createAccount = async () => {
    await post('auth/signup', {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      confirm_password: form.repeated,
      source: 'WEB',
    })
    navigate('/register/personaldetails', { replace: true })
  }

  const report = (err: unknown) => setError(err instanceof Error ? err.message : 'That did not work. Please try again.')

  const verifyOtp = async (otp: string) => {
    const { token } = await post<{ phoneNumber: string; otp: string }, { token: string }>('auth/verifyOtp', {
      phoneNumber: form.phone,
      otp,
    })
    window.localStorage.setItem('abhyasi-token', token)
    setVerifiedPhone(countryCode + form.phone)
    setOtpOpen(false)
    await createAccount().catch(report) // Explained on the form, where it can be corrected
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (form.phone.length < (countryCode === '+91' ? 10 : 6)) return setError('Please enter a valid mobile number.')
    const problem = passwordProblem(form.password, form.repeated)
    if (problem) return setError(problem)
    setBusy(true)
    try {
      await (verifiedPhone === countryCode + form.phone ? createAccount() : sendOtp())
    } catch (err) {
      report(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Create your free profile"
      subtitle="We check every profile, so please use your real name and number."
      footer={
        <>
          Already have a profile?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-600">
            Log in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        <TextInput label="Full name" autoComplete="name" required maxLength={60} {...field('name')} />
        <TextInput label="Email" type="email" autoComplete="email" required {...field('email')} />
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
            Mobile number
          </label>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setChoosingCode(true)}
              aria-label={`Country code ${countryCode}`}
              className="flex w-24 flex-shrink-0 items-center justify-between rounded-lg border border-slate-300 bg-white px-3 text-[15px] text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            >
              {countryCode}
              <ChevronDownIcon className="h-4 w-4 text-slate-500" aria-hidden="true" />
            </button>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              required
              maxLength={countryCode === '+91' ? 10 : 15}
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value.replace(/\D/g, '') })}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3.5 py-2.5 text-[15px] text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </div>
        </div>
        <PasswordInput label="Password" hint={PASSWORD_HINT} autoComplete="new-password" required {...field('password')} />
        <PasswordInput label="Repeat password" autoComplete="new-password" required {...field('repeated')} />
        <label className="flex items-start gap-3 text-sm text-slate-700">
          <input
            type="checkbox"
            required
            checked={form.agree}
            onChange={(event) => {
              event.target.setCustomValidity('')
              setForm({ ...form, agree: event.target.checked })
            }}
            onInvalid={(event) => event.currentTarget.setCustomValidity('Please agree to the Privacy Policy and Terms & Conditions to continue.')}
            className="mt-0.5 h-4 w-4 flex-shrink-0 accent-brand-600"
          />
          <span>
            I agree to the{' '}
            <a href="/privacy-policy" target="_blank" rel="noopener" className="font-semibold text-brand-700 underline hover:text-brand-600">
              Privacy Policy
            </a>{' '}
            and{' '}
            <a href="/terms-conditions" target="_blank" rel="noopener" className="font-semibold text-brand-700 underline hover:text-brand-600">
              Terms &amp; Conditions
            </a>
            .
          </span>
        </label>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" fullWidth disabled={busy}>
          {busy ? 'Please wait…' : 'Register free'}
        </Button>
      </form>

      <OtpModal
        open={otpOpen}
        message={receivedOtp ? 'Your code is filled in. Tap Confirm to continue.' : `We have sent a 6-digit code to ${countryCode} ${form.phone}.`}
        initialOtp={receivedOtp}
        onClose={() => setOtpOpen(false)}
        onVerify={verifyOtp}
        onResend={sendOtp}
      />
      <SelectModal
        isOpen={choosingCode}
        title="Country code"
        options={COUNTRY_CODES.map(codeLabel)}
        selected={codeLabel(COUNTRY_CODES.find(({ value }) => value === countryCode) ?? COUNTRY_CODES[0])}
        onClose={() => setChoosingCode(false)}
        onConfirm={(option) => setCountryCode(option.slice(option.lastIndexOf('+')))}
      />
    </AuthLayout>
  )
}
