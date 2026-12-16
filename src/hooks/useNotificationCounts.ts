import { useCallback, useEffect, useState } from 'react'
import { useLocation } from '@/lib/router'
import { useApiClient } from './useApiClient'

const lists = [
  'interestReceived',
  'accepted',
  'acceptedByMe',
  'interestSent',
  'unlockedProfiles',
  'contactSharedWithMe',
  'iDeclined',
  'theyDeclined',
  'shortlisted',
  'ignored',
  'blocked',
] as const

export type ActivityList = (typeof lists)[number]
type Counts = Record<ActivityList, number>

const zeros = Object.fromEntries(lists.map((key) => [key, 0])) as Counts

/**
 * Profiles in each activity list (`totals`), how many the member has not seen yet (`counts`) and unread chat
 * messages. Refreshed on every page change.
 */
export const useNotificationCounts = () => {
  const { get } = useApiClient()
  const [totals, setTotals] = useState(zeros)
  const [counts, setCounts] = useState({ ...zeros, total: 0 })

  const [unreadMessages, setUnreadMessages] = useState(0)
  const { pathname } = useLocation()

  const refetch = useCallback(async () => {
    try {
      const response = await get<{ totals: Counts; unseen: Counts }>('dashboard/activityCounts')
      const unseen = { ...zeros, ...response.unseen }
      setTotals({ ...zeros, ...response.totals })
      // The bell counts only what other members did.
      setCounts({ ...unseen, total: unseen.interestReceived + unseen.accepted + unseen.contactSharedWithMe })
    } catch {
      // Keep the last known numbers; they are only a hint
    }
  }, [get])

  useEffect(() => {
    void refetch()
    get<{ data: { unreadCount: number } }>('chat/unreadCount')
      .then(({ data }) => setUnreadMessages(data.unreadCount))
      .catch(() => undefined)
  }, [refetch, get, pathname])

  return { counts, totals, unreadMessages, refetch }
}
