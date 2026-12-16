import { useCallback, useEffect, useState } from 'react'
import { useApiClient } from './useApiClient'
import type { ProfileDetailResponse } from '../types/profileView'
import type { ProfileViewData } from '../types/profile'
import { transformProfileDetailV1 } from '../utils/profileDetailTransform'

export const useProfileDetail = (profileId: string | undefined) => {
  const { get } = useApiClient()
  const [profile, setProfile] = useState<ProfileViewData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refetch = useCallback(async () => {
    setError(null)
    try {
      const { data } = await get<ProfileDetailResponse>(`dashboard/getDetailView1/${profileId}`)
      setProfile(transformProfileDetailV1(data))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load this profile.')
    }
  }, [get, profileId])

  useEffect(() => {
    setProfile(null)
    void refetch()
  }, [refetch])

  return { profile, error, refetch }
}
