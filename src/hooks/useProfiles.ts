import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { findOpenList, saveOpenList, type CardChange, type ListSource } from '@/lib/openList'
import { ApiError, useApiClient } from './useApiClient'
import type { ApiProfile, ApiProfileResponse } from '../types/api'
import type { FilterChip } from '../types/filters'
import type { MatchProfile } from '../types/match'
import { transformApiProfiles } from '../utils/profileTransform'

/** The list endpoints wrap their profiles under different names. */
const profilesIn = (response: ApiProfileResponse): ApiProfile[] => {
  const profiles = response.filteredProfiles ?? response.shortlistedProfilesData ?? response.ignoreListData
  if (!profiles) throw new Error(response.message || 'Could not load profiles.')
  return profiles
}

/** Loads pages of any list of members. */
export const useProfilePages = () => {
  const { get, post } = useApiClient()

  const loadPage = useCallback(
    async ({ endpoint, pageSize, matches }: ListSource, page: number) => {
      const response = matches
        ? await post<unknown, ApiProfileResponse>('dashboard/matches', { ...matches, page, limit: pageSize })
        : await get<ApiProfileResponse>(`${endpoint}?page=${page}&limit=${pageSize}`)
      return { profiles: transformApiProfiles(profilesIn(response)), total: response.total, hasMore: Boolean(response.hasMore), chips: response.chips }
    },
    [get, post],
  )

  /**
   * The members that follow `loaded`.
   * `removed`: how many of those have left the list since, so that the following ones moved up.
   */
  const loadNext = useCallback(
    async (source: ListSource, loaded: MatchProfile[], removed = 0) => {
      const known = new Set(loaded.map(({ id }) => id))
      for (let page = Math.floor(Math.max(0, loaded.length - removed) / source.pageSize) + 1; ; page += 1) {
        const next = await loadPage(source, page)
        const added = next.profiles.filter(({ id }) => !known.has(id))
        if (added.length > 0 || !next.hasMore) return { added, hasMore: next.hasMore }
      }
    },
    [loadPage],
  )

  return { loadPage, loadNext }
}

type ProfilesOptions = {
  pageSize?: number
  /** Loads one of the match lists instead of `endpoint`. Keep the same object until something in it changes. */
  matches?: ListSource['matches']
  /** Profiles opened from this list can slide to the next one, and going back shows it again as it was */
  remember?: boolean
}

/** Loads one list of members page by page, e.g. `dashboard/getProfileVisitors` or a list of matches. */
export const useProfiles = (endpoint: string, { pageSize = 12, matches, remember = false }: ProfilesOptions = {}) => {
  const { loadPage, loadNext } = useProfilePages()
  const source = useMemo<ListSource>(() => ({ endpoint, pageSize, matches }), [endpoint, pageSize, matches])
  const [left] = useState(() => (remember ? findOpenList(source) : null))

  const [profiles, setProfiles] = useState<MatchProfile[]>(left?.profiles ?? [])
  const [total, setTotal] = useState(left?.total ?? 0)
  const [hasMore, setHasMore] = useState(left?.hasMore ?? false)
  const [loading, setLoading] = useState(!left)
  const [error, setError] = useState<string | null>(null)
  /** Set when the member's plan does not include this list */
  const [upgradeMessage, setUpgradeMessage] = useState<string | null>(null)
  /** Quick filters above the matches */
  const [chips, setChips] = useState<FilterChip[]>(left?.chips ?? [])
  const [changes, setChanges] = useState<Record<string, CardChange>>(left?.changes ?? {})

  // A new list makes answers for the previous one worthless.
  const currentList = useRef(0)
  const loadingMore = useRef(false)
  /** The list that needs no loading, because it was kept */
  const kept = useRef(left ? source : null)

  const refetch = useCallback(async () => {
    const list = ++currentList.current
    loadingMore.current = false
    setLoading(true)
    setError(null)
    setUpgradeMessage(null)
    try {
      const first = await loadPage(source, 1)
      if (list !== currentList.current) return
      setProfiles(first.profiles)
      setTotal(first.total ?? first.profiles.length)
      setHasMore(first.hasMore)
      if (first.chips) setChips(first.chips)
    } catch (err) {
      if (list !== currentList.current) return
      setProfiles([])
      setHasMore(false)
      const message = err instanceof Error ? err.message : 'Could not load profiles.'
      if (err instanceof ApiError && err.details.upgradeRequired) setUpgradeMessage(message)
      else setError(message)
    }
    setLoading(false)
  }, [loadPage, source])

  const loadMore = useCallback(async () => {
    if (loadingMore.current) return
    loadingMore.current = true
    const list = currentList.current
    try {
      const removed = profiles.filter(({ id }) => changes[id]?.hidden).length
      const next = await loadNext(source, profiles, removed)
      if (list !== currentList.current) return
      setProfiles((current) => [...current, ...next.added])
      setHasMore(next.hasMore)
    } catch {
      // Scrolling to the end again tries once more
    } finally {
      if (list === currentList.current) loadingMore.current = false
    }
  }, [changes, loadNext, profiles, source])

  const onChange = useCallback(
    (id: string, change: CardChange) => setChanges((current) => ({ ...current, [id]: { ...current[id], ...change } })),
    [],
  )

  useEffect(() => {
    if (kept.current !== source) {
      kept.current = null
      void refetch()
    }
    return () => {
      currentList.current += 1
      loadingMore.current = false
    }
  }, [refetch, source])

  useEffect(() => {
    if (remember && !loading && !error && !upgradeMessage) saveOpenList({ source, profiles, total, chips, hasMore, changes })
  }, [remember, loading, error, upgradeMessage, source, profiles, total, chips, hasMore, changes])

  return { profiles, total, chips, hasMore, loading, error, upgradeMessage, changes, onChange, scrollTo: left?.viewed, refetch, loadMore }
}
