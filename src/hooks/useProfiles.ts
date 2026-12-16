import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, useApiClient } from './useApiClient'
import type { ApiProfile, ApiProfileResponse } from '../types/api'
import type { FilterChip, MatchFilters, MatchListName } from '../types/filters'
import type { MatchProfile } from '../types/match'
import { transformApiProfiles } from '../utils/profileTransform'

/** The list endpoints wrap their profiles under different names. */
const profilesIn = (response: ApiProfileResponse): ApiProfile[] => {
  const profiles = response.filteredProfiles ?? response.shortlistedProfilesData ?? response.ignoreListData
  if (!profiles) throw new Error(response.message || 'Could not load profiles.')
  return profiles
}

type ProfilesOptions = {
  pageSize?: number
  /** Loads one of the match lists instead of `endpoint`. Keep the same object until something in it changes. */
  matches?: { list: MatchListName; q: string; filters: MatchFilters }
}

/** Loads one list of members page by page, e.g. `dashboard/getProfileVisitors` or a list of matches. */
export const useProfiles = (endpoint: string, { pageSize = 12, matches }: ProfilesOptions = {}) => {
  const { get, post } = useApiClient()
  const [profiles, setProfiles] = useState<MatchProfile[]>([])
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  /** Set when the member's plan does not include this list */
  const [upgradeMessage, setUpgradeMessage] = useState<string | null>(null)

  /** Quick filters above the matches */
  const [chips, setChips] = useState<FilterChip[]>([])

  // A new list makes answers for the previous one worthless.
  const currentList = useRef(0)
  const loadingMore = useRef(false)

  const loadPage = useCallback(
    async (page: number) => {
      const response = matches
        ? await post<unknown, ApiProfileResponse>('dashboard/matches', { ...matches, page, limit: pageSize })
        : await get<ApiProfileResponse>(`${endpoint}?page=${page}&limit=${pageSize}`)
      if (response.chips) setChips(response.chips)
      return { profiles: transformApiProfiles(profilesIn(response)), total: response.total, hasMore: response.hasMore }
    },
    [endpoint, get, matches, pageSize, post],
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

  return { profiles, total, chips, hasMore, loading, error, upgradeMessage, refetch, loadMore }
}
