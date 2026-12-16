import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, useApiClient } from './useApiClient'
import type { ApiProfile, ApiProfileResponse, ProfileSearchPayload } from '../types/api'
import type { MatchProfile } from '../types/match'
import { transformApiProfiles } from '../utils/profileTransform'

/** The list endpoints wrap their profiles under different names. */
const profilesIn = (response: ApiProfileResponse): ApiProfile[] => {
  const profiles = response.filteredProfiles ?? response.shortlistedProfilesData ?? response.ignoreListData
  if (!profiles) throw new Error(response.message || 'Could not load profiles.')
  return profiles
}

type ProfilesOptions = {
  /** Words to look for in the profiles */
  query?: string
  /** Quick filters of the match lists, e.g. `active` or `verified` */
  filters?: string[]
  pageSize?: number
  /** Sent as the body of a POST request (the search page) */
  search?: ProfileSearchPayload
}

/** Loads one list of members page by page, e.g. `dashboard/getAllProfiles`. */
export const useProfiles = (
  endpoint: string,
  { query = '', filters = [], pageSize = 12, search }: ProfilesOptions = {},
) => {
  const { get, post } = useApiClient()
  const [profiles, setProfiles] = useState<MatchProfile[]>([])
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  /** Set when the member's plan does not include this list */
  const [upgradeMessage, setUpgradeMessage] = useState<string | null>(null)

  const filter = filters.join(',')
  // A new list makes answers for the previous one worthless.
  const currentList = useRef(0)
  const loadingMore = useRef(false)

  const loadPage = useCallback(
    async (page: number) => {
      const params = new URLSearchParams({ page: String(page), limit: String(pageSize) })
      if (query) params.set('q', query)
      if (filter) params.set('filter', filter)
      const path = `${endpoint}?${params}`
      const response = search
        ? await post<ProfileSearchPayload, ApiProfileResponse>(path, search)
        : await get<ApiProfileResponse>(path)
      return { profiles: transformApiProfiles(profilesIn(response)), total: response.total, hasMore: response.hasMore }
    },
    [endpoint, filter, get, pageSize, post, query, search],
  )

  const refetch = useCallback(async () => {
    const list = ++currentList.current
    loadingMore.current = false
    setLoading(true)
    setError(null)
    setUpgradeMessage(null)
    try {
      const first = await loadPage(1)
      if (list !== currentList.current) return
      setProfiles(first.profiles)
      setTotal(first.total ?? first.profiles.length)
      setHasMore(Boolean(first.hasMore))
    } catch (err) {
      if (list !== currentList.current) return
      setProfiles([])
      setHasMore(false)
      const message = err instanceof Error ? err.message : 'Could not load profiles.'
      if (err instanceof ApiError && err.details.upgradeRequired) setUpgradeMessage(message)
      else setError(message)
    }
    setLoading(false)
  }, [loadPage])

  /** `removed`: loaded profiles that have left the list since, so the following ones moved up. */
  const loadMore = useCallback(
    async (removed = 0) => {
      if (loadingMore.current) return
      loadingMore.current = true
      const list = currentList.current
      const known = new Set(profiles.map(({ id }) => id))
      let page = Math.floor(Math.max(0, profiles.length - removed) / pageSize) + 1
      try {
        for (;;) {
          const next = await loadPage(page)
          if (list !== currentList.current) return
          const added = next.profiles.filter(({ id }) => !known.has(id))
          if (added.length > 0 || !next.hasMore) {
            setProfiles((current) => [...current, ...added])
            setHasMore(Boolean(next.hasMore))
            return
          }
          page += 1
        }
      } catch {
        // Scrolling to the end again tries once more
      } finally {
        if (list === currentList.current) loadingMore.current = false
      }
    },
    [loadPage, pageSize, profiles],
  )

  useEffect(() => {
    void refetch()
    return () => {
      currentList.current += 1
    }
  }, [refetch])

  return { profiles, total, hasMore, loading, error, upgradeMessage, refetch, loadMore }
}
