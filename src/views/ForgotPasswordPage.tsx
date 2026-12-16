import { useState, type FormEvent } from 'react'
import { PASSWORD_HINT, passwordProblem } from '@/lib/password'
import { Link, useNavigate } from '@/lib/router'
import { Button } from '../components/common/Button'
import { AuthLayout } from '../components/forms/AuthLayout'
import { OtpModal } from '../components/forms/OtpModal'
import { PasswordInput } from '../components/forms/PasswordInput'
import { TextInput } from '../components/forms/TextInput'
import { useApiClient } from '../hooks/useApiClient'
import { showToast } from '../utils/toast'

export const ForgotPasswordPage = () => {
  const { get, post } = useApiClient()
  const navigate = useNavigate()
  const [phoneNumber, setPhoneNumber] = useState('')
  /** Says where the code was sent; set while the OTP window is open */
  const [sentMessage, setSentMessage] = useState<string | null>(null)
  /** Allows only a new password to be set, for a few minutes */
  const [resetToken, setResetToken] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [repeated, setRepeated] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const sendOtp = async () => {
    const { message } = await get<{ message: string }>(`auth/forgetPassword/${phoneNumber}`)
    setSentMessage(`${message}.`.replace('..', '.'))
  }

  const verifyOtp = async (otp: string) => {
    const { token } = await post<{ phoneNumber: string; otp: string }, { token: string }>('auth/verifyForgottenOTP', {
      phoneNumber,
      otp,
    })
    setResetToken(token)
    setSentMessage(null)
  }

  const savePassword = async () => {
    const problem = passwordProblem(password, repeated)
    if (problem) throw new Error(problem)
    const previousToken = window.localStorage.getItem('abhyasi-token')
    window.localStorage.setItem('abhyasi-token', resetToken ?? '')
    try {
      await post('auth/updateForgottenPassword', { password })
    } finally {
      if (previousToken) window.localStorage.setItem('abhyasi-token', previousToken)
      else window.localStorage.removeItem('abhyasi-token')
    }
    showToast('Your password is changed. Please log in.', 'success')
    navigate('/login', { replace: true })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await (resetToken ? savePassword() : sendOtp())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That did not work. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title={resetToken ? 'Set a new password' : 'Forgot password?'}
      subtitle={
        resetToken ? 'Choose a password that you do not use elsewhere.' : 'We will send an OTP to your registered mobile number.'
      }
      footer={
        <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-600">
          Back to login
        </Link>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        {resetToken ? (
          <>
            <PasswordInput
              key="new"
              label="New password"
              hint={PASSWORD_HINT}
              autoComplete="new-password"
              required
              autoFocus
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <PasswordInput
              key="repeat"
              label="Repeat new password"
              autoComplete="new-password"
              required
              value={repeated}
              onChange={(event) => setRepeated(event.target.value)}
            />
          </>
        ) : (
          <TextInput
            label="Mobile number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            required
            autoFocus
            placeholder="10-digit mobile number"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, ''))}
          />
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" fullWidth disabled={busy}>
          {busy ? 'Please wait…' : resetToken ? 'Save password' : 'Send OTP'}
        </Button>
      </form>

      <OtpModal
        open={sentMessage !== null}
        message={sentMessage ?? undefined}
        onClose={() => setSentMessage(null)}
        onVerify={verifyOtp}
        onResend={sendOtp}
      />
    </AuthLayout>
  )
}
