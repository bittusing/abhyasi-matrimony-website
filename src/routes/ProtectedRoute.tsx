'use client'

import { useSyncExternalStore, type ReactNode } from 'react'
import { Navigate } from '@/lib/router'
import { readToken } from '@/lib/session'

const noChanges = () => () => undefined

/**
 * Lets only signed-in members in. The token is not checked with the server here: the first request of the page
 * does that, and a refused token signs the member out (see useApiClient). This saves a round trip on every visit.
 */
export const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  // 'checking' while the server renders and during hydration, so both match; the browser's storage is read after.
  const status = useSyncExternalStore(
    noChanges,
    () => (readToken() ? 'valid' : 'invalid'),
    () => 'checking',
  )

  if (status === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-pink-500 border-r-transparent" />
      </div>
    )
  }

  if (status === 'invalid') {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
