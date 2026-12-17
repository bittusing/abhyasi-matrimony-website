import { useCallback, useEffect, useRef, useState } from 'react'
import { useApiClient } from './useApiClient'
import type { ProfileDetailResponse } from '../types/profileView'
import type { ProfileViewData } from '../types/profile'
import { transformProfileDetailV1 } from '../utils/profileDetailTransform'

/**
 * The profile on screen and the ones next to it, which are loaded in advance.
 * Only the profile on screen counts as visited.
 */
export const useProfileDetails = (id: string, previous?: string, next?: string) => {
  const { get } = useApiClient()
  const [profiles, setProfiles] = useState<Record<string, ProfileViewData>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const known = useRef(new Set<string>())

  const load = useCallback(
    async (profileId: string, preview: boolean) => {
      try {
        const { data } = await get<ProfileDetailResponse>(`dashboard/getDetailView1/${profileId}${preview ? '?preview=1' : ''}`)
        known.current.add(profileId)
        setProfiles((current) => ({ ...current, [profileId]: transformProfileDetailV1(data) }))
        setErrors(({ [profileId]: _solved, ...others }) => others)
      } catch (err) {
        if (preview) return // it is tried again when the member slides there
        setErrors((current) => ({ ...current, [profileId]: err instanceof Error ? err.message : 'Could not load this profile.' }))
      }
    },
    [get],
  )

  const refetch = useCallback(() => load(id, false), [id, load])

  useEffect(() => {
    let left = false
    void refetch().then(() => {
      for (const neighbour of [next, previous]) {
        if (!left && neighbour && !known.current.has(neighbour)) void load(neighbour, true)
      }
    })
    return () => {
      left = true
    }
  }, [load, next, previous, refetch])

  return { profiles, errors, refetch }
}
