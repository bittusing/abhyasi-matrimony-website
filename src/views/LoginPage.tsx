import { useState, type FormEvent } from 'react'
import { registrationRoutes } from '@/lib/registration'
import { Link, useNavigate } from '@/lib/router'
import { Button } from '../components/common/Button'
import { AuthLayout } from '../components/forms/AuthLayout'
import { PasswordInput } from '../components/forms/PasswordInput'
import { TextInput } from '../components/forms/TextInput'
import { preloadMember } from '../context/MemberContext'
import { useApiClient } from '../hooks/useApiClient'
import type { AuthResponse } from '../types/auth'

export const LoginPage = () => {
  const { get, post } = useApiClient()
  const navigate = useNavigate()
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const { token, id, screenName } = await post<{ phoneNumber: string; password: string }, AuthResponse>('auth/login', {
        phoneNumber,
        password,
      })
      window.localStorage.setItem('abhyasi-token', token)
      window.localStorage.setItem('abhyasi-user-id', id)
      // The member area needs the member first: ask for it now instead of after the page has opened.
      if (screenName?.toLowerCase() === 'dashboard') preloadMember(get)
      // Members who have not finished registration continue where they stopped.
      // Members with a finished profile go back to the page that sent them here (?next=/settings/delete); only paths on this site.
      const next = new URLSearchParams(window.location.search).get('next')
      const back = next && /^\/(?![/\\])/.test(next) ? next : null
      const step = screenName?.toLowerCase() ?? ''
      navigate((step === 'dashboard' && back) || registrationRoutes[step] || '/matches', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not log in. Please try again.')
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in with your mobile number to see your matches."
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-600">
            Create a free profile
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        <TextInput
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          autoComplete="username"
          required
          autoFocus
          placeholder="10-digit mobile number"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, ''))}
        />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
            Forgot password?
          </Link>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" fullWidth disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthLayout>
  )
}
