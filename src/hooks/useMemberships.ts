import { useCallback, useEffect, useState } from 'react'
import type { MembershipPlan, MyMembership } from '../types/membership'
import { useApiClient } from './useApiClient'

type MyMembershipResponse = { membershipData: MyMembership | null }

/** The plans on sale and the member's own running plan. */
export const useMemberships = () => {
  const { get } = useApiClient()
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [myMembership, setMyMembership] = useState<MyMembership | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [planList, mine] = await Promise.all([
        get<MembershipPlan[]>('dashboard/getMembershipList'),
        get<MyMembershipResponse>('dashboard/getMyMembershipDetails'),
      ])
      setPlans(planList)
      setMyMembership(mine.membershipData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load membership plans.')
    } finally {
      setIsLoading(false)
    }
  }, [get])

  useEffect(() => {
    void refetch()
  }, [refetch])

  return { plans, myMembership, isLoading, error, refetch }
}

/** Only the member's own plan, fetched when `enabled` turns true (for confirmation dialogs). */
export const useMyMembership = (enabled: boolean) => {
  const { get } = useApiClient()
  const [membership, setMembership] = useState<MyMembership | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    setIsLoading(true)
    get<MyMembershipResponse>('dashboard/getMyMembershipDetails')
      .then((response) => !cancelled && setMembership(response.membershipData))
      .catch(() => !cancelled && setMembership(null))
      .finally(() => !cancelled && setIsLoading(false))
    return () => {
      cancelled = true
    }
  }, [enabled, get])

  return { membership, isLoading }
}
