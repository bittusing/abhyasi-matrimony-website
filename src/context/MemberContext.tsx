'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { Navigate } from '@/lib/router'
import { photoUrl } from '@/lib/backendUrl'
import { registrationRoutes } from '@/lib/registration'
import { readSavedMember, saveMember, signOut } from '@/lib/session'
import { Button } from '../components/common/Button'
import { Spinner } from '../components/common/Spinner'
import { ApiError, useApiClient } from '../hooks/useApiClient'

export type Member = {
  _id: string
  name?: string
  heartsId?: number
  gender?: string
  countryCode?: string
  planName?: string
  kycStatus?: 'pending' | 'verified' | 'failed'
  screenName?: string
  spotlightUntil?: string | null
  profilePic?: Array<{ id: string; primary?: boolean }>
  photo: string | null
}

type MemberContextValue = {
  member: Member
  /** Reload after the member changes their name or photos */
  refreshMember: () => Promise<void>
}

const MemberContext = createContext<MemberContextValue | null>(null)

export const useMember = () => {
  const value = useContext(MemberContext)
  if (!value) throw new Error('useMember must be used inside MemberProvider')
  return value
}

const photoOf = ({ _id, profilePic = [] }: Omit<Member, 'photo'>) => {
  const primary = profilePic.find((picture) => picture.primary) ?? profilePic[0]
  return primary?.id ? photoUrl(_id, primary.id, 960) : null
}

type Account = Omit<Member, 'photo'>
type Getter = ReturnType<typeof useApiClient>['get']

/** Started at login, so the member is on the way while the next page opens. */
let early: Promise<Account> | null = null

export const preloadMember = (get: Getter) => {
  early = get<{ data: Account }>('auth/getUser').then(({ data }) => data)
  early.catch(() => undefined) // whoever uses it handles the failure
}

/**
 * Loads the signed-in member and lets only fully registered members see the member area.
 * The member saved on this browser is shown at once and refreshed in the background, so pages do not wait for it.
 */
export const MemberProvider = ({ children }: { children: ReactNode }) => {
  const { get } = useApiClient()
  const [member, setMember] = useState<Member | null>(() => readSavedMember<Member>())
  const [failure, setFailure] = useState<'signed-out' | 'unreachable' | null>(null)

  const refreshMember = useCallback(async () => {
    setFailure(null)
    const started = early
    early = null
    try {
      const data = started ? await started : (await get<{ data: Account }>('auth/getUser')).data
      const fresh = { ...data, photo: photoOf(data) }
      setMember(fresh)
      saveMember(fresh)
      // Members who signed up with an OTP have no saved id yet; lists opened from a page need it.
      if (data._id) window.localStorage.setItem('abhyasi-user-id', data._id)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        signOut()
        setFailure('signed-out')
      } else {
        // A member already on screen stays; the next refresh tries again.
        setFailure('unreachable')
      }
    }
  }, [get])

  useEffect(() => {
    void refreshMember()
  }, [refreshMember])

  if (failure === 'signed-out') return <Navigate to="/login" />

  if (!member) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        {failure ? (
          <div className="max-w-sm text-center">
            <p className="font-display text-lg font-semibold text-slate-900">We could not load your account</p>
            <p className="mt-1 text-sm text-slate-600">Check your internet connection and try again.</p>
            <Button className="mt-4" onClick={() => void refreshMember()}>
              Try again
            </Button>
          </div>
        ) : (
          <Spinner label="Loading" />
        )}
      </div>
    )
  }

  const step = member.screenName?.toLowerCase() ?? ''
  if (step !== 'dashboard') return <Navigate to={registrationRoutes[step] ?? registrationRoutes.personaldetails} />

  return <MemberContext.Provider value={{ member, refreshMember }}>{children}</MemberContext.Provider>
}
