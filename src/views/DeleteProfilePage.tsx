import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from '@/lib/router'
import { signOut } from '@/lib/session'
import { Button } from '../components/common/Button'
import { ConfirmModal } from '../components/forms/ConfirmModal'
import { showToast as showGlobalToast } from '../utils/toast'
import { useDeleteProfile } from '../hooks/useDeleteProfile'
import { PageHeader } from '../components/member/PageHeader'

type ToastVariant = 'success' | 'error'

type ToastState = {
  message: string
  variant: ToastVariant
} | null

const reasons = [
  { id: 1, label: 'I found my match on Abhyasi Matrimony' },
  { id: 2, label: 'I found my match elsewhere' },
  { id: 3, label: 'I am unhappy with services' },
  { id: 4, label: 'Marry later / create profile later' },
  { id: 5, label: 'I have to do some changes in my profile' },
  { id: 6, label: 'Privacy issues' },
  { id: 7, label: 'Other reasons' },
]

export const DeleteProfilePage = () => {
  const [selectedReason, setSelectedReason] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [toast, setToast] = useState<ToastState>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const { deleteProfile, isDeleting } = useDeleteProfile()
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()

  const showToast = (message: string, variant: ToastVariant) => {
    setToast({ message, variant })
  }

  useEffect(() => {
    if (!toast) {
      return undefined
    }
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedReason) {
      const errorMessage = 'Please select a reason before continuing.'
      setFormError(errorMessage)
      showToast(errorMessage, 'error')
      return
    }

    setFormError(null)
    setConfirming(true)
  }

  const deleteAccount = async () => {
    setConfirming(false)
    if (!selectedReason) return

    try {
      await deleteProfile({
        reasonForDeletion: selectedReason,
        deletionComment: comment.trim() || 'No additional details provided.',
      })
      // The account is gone, so this browser must forget it too.
      signOut()
      showGlobalToast('Your profile has been deleted.', 'success')
      navigate('/', { replace: true })
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message.replace('API ', '') || 'Unable to delete profile.'
          : 'Unable to delete profile.'
      showToast(message, 'error')
    }
  }

  const selectedReasonLabel = useMemo(() => {
    if (!selectedReason) return ''
    return reasons.find((reason) => reason.id === selectedReason)?.label ?? ''
  }, [selectedReason])

  return (
    <>
      <section>
        <PageHeader title="Delete profile" subtitle="This permanently removes your account. Please tell us why." />

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-800">
              Why are you deleting your profile?
            </p>
            <div className="space-y-3">
              {reasons.map((reason) => (
                <label
                  key={reason.id}
                  className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 transition hover:border-pink-200"
                >
                  <input
                    type="radio"
                    name="delete-reason"
                    value={reason.id}
                    checked={selectedReason === reason.id}
                    onChange={() => setSelectedReason(reason.id)}
                    className="h-4 w-4 accent-pink-500"
                    aria-label={reason.label}
                  />
                  <span>{reason.label}</span>
                </label>
              ))}
            </div>
            {formError && <p className="text-xs font-semibold text-rose-500">{formError}</p>}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800" htmlFor="delete-comment">
              Additional comments (optional)
            </label>
            <textarea
              id="delete-comment"
              name="delete-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={300}
              rows={3}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              placeholder="Share any feedback that could help us improve."
            />
            {selectedReasonLabel && (
              <p className="text-xs text-slate-500">
                Selected reason: {selectedReasonLabel}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-rose-50 px-4 py-3 text-xs text-rose-700">
            Deleting your profile removes your profile, photos, interests and matches, and ends any plan or pack you
            bought. This cannot be undone. <a href="/delete-account" className="font-semibold underline">What is kept</a>
          </div>

          <Button
            type="submit"
            size="lg"
            className="bg-rose-500 hover:bg-rose-600"
            disabled={isDeleting}
            fullWidth
          >
            {isDeleting ? 'Deleting...' : 'Delete profile permanently'}
          </Button>
        </form>
      </section>

      <ConfirmModal
        open={confirming}
        title="Delete your profile?"
        description="Your profile, interests and matches are removed for good. This cannot be undone."
        cancelLabel="Keep my profile"
        confirmLabel="Delete"
        onCancel={() => setConfirming(false)}
        onConfirm={deleteAccount}
      />

      {toast && (
        <div className="fixed inset-x-4 bottom-24 z-50 sm:left-auto sm:right-6 lg:bottom-6">
          <div
            role="status"
            aria-live="polite"
            className={`flex items-start gap-3 rounded-2xl px-5 py-4 text-sm shadow-2xl ${
              toast.variant === 'success'
                ? 'bg-emerald-500/90 text-white'
                : 'bg-rose-500/90 text-white'
            }`}
          >
            <div className="flex-1">
              <p className="font-semibold">{toast.variant === 'success' ? 'Success' : 'Heads up'}</p>
              <p>{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="-m-2 flex h-9 w-9 items-center justify-center rounded-full text-lg text-white/80 transition hover:bg-white/20 hover:text-white"
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  )
}

