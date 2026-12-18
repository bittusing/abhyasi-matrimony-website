import { useMemo, useState } from 'react'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'
import { Button } from '../components/common/Button'
import { TextInput } from '../components/forms/TextInput'
import { Toast } from '../components/common/Toast'
import { useChangePassword } from '../hooks/useChangePassword'
import { PageHeader } from '../components/member/PageHeader'

const initialFormState = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

export const ChangePasswordPage = () => {
  const [form, setForm] = useState(initialFormState)
  const [toasts, setToasts] = useState<
    Array<{ id: string; message: string; variant: 'success' | 'error' }>
  >([])
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { changePassword, isUpdating } = useChangePassword()

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const showToast = (message: string, variant: 'success' | 'error') => {
    const id = globalThis.crypto?.randomUUID() ?? `${Date.now()}`
    setToasts((prev) => [...prev, { id, message, variant }])
  }

  const dismissToast = (toastId: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== toastId))
    }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (form.newPassword !== form.confirmPassword) {
      const mismatchMessage = 'New password and confirmation must match.'
      setFieldError(mismatchMessage)
      showToast(mismatchMessage, 'error')
      return
    }

    setFieldError(null)
    try {
      const response = await changePassword({
        current_password: form.currentPassword,
        new_password: form.newPassword,
      })
      showToast(response?.message ?? 'Password updated successfully.', 'success')
      setForm(initialFormState)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message.replace('API ', '') || 'Unable to update password.'
          : 'Unable to update password.'
      showToast(message, 'error')
    }
  }

  const passwordStrengthHint = useMemo(() => {
    if (!form.newPassword) {
      return 'Use at least 8 characters with letters, numbers, and symbols.'
    }
    if (form.newPassword.length < 8) {
      return 'Too short — aim for 8 characters or more.'
    }
    return undefined
  }, [form.newPassword])

  return (
    <>
      <section>
        <PageHeader title="Change password" />
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="relative">
          <TextInput
            label="Current Password"
              type={showCurrentPassword ? 'text' : 'password'}
            name="currentPassword"
            autoComplete="current-password"
            required
            value={form.currentPassword}
            onChange={handleChange}
          />
            <button
              type="button"
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              className="absolute right-1.5 top-[31px] flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:text-slate-800"
              aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
            >
              {showCurrentPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          </div>
          <div className="relative">
          <TextInput
            label="New Password"
              type={showNewPassword ? 'text' : 'password'}
            name="newPassword"
            autoComplete="new-password"
            required
            value={form.newPassword}
            onChange={handleChange}
            hint={passwordStrengthHint}
          />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-1.5 top-[31px] flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:text-slate-800"
              aria-label={showNewPassword ? 'Hide password' : 'Show password'}
            >
              {showNewPassword ? (
                <EyeSlashIcon className="h-5 w-5" />
              ) : (
                <EyeIcon className="h-5 w-5" />
              )}
            </button>
          </div>
          <div className="space-y-2">
            <div className="relative">
            <TextInput
              label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              autoComplete="new-password"
              required
              value={form.confirmPassword}
              onChange={handleChange}
            />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-1.5 top-[31px] flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:text-slate-800"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? (
                  <EyeSlashIcon className="h-5 w-5" />
                ) : (
                  <EyeIcon className="h-5 w-5" />
                )}
              </button>
            </div>
            {fieldError && <p className="text-xs font-semibold text-rose-500">{fieldError}</p>}
          </div>
          <Button size="lg" fullWidth type="submit" disabled={isUpdating}>
            {isUpdating ? 'Updating...' : 'Update password'}
          </Button>
        </form>
      </section>
      <div className="pointer-events-none fixed inset-x-4 top-4 z-[10000] space-y-3 sm:left-auto sm:right-6 sm:top-6 sm:w-80">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            message={toast.message}
            variant={toast.variant}
            onClose={() => dismissToast(toast.id)}
            duration={toast.variant === 'error' ? 4000 : 2000}
            className="pointer-events-auto"
          />
        ))}
        </div>
    </>
  )
}