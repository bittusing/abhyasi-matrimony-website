import { useCallback, useState } from 'react'
import { useApiClient } from './useApiClient'

export type UnlockProfileResponse = {
  code: string
  status: 'success' | 'failed'
  message?: string
  contactViewsLeft?: number
}

export const useUnlockProfile = () => {
  const api = useApiClient()
  const [isUnlocking, setIsUnlocking] = useState(false)

  const unlockProfile = useCallback(
    async (profileId: string) => {
      setIsUnlocking(true)
      try {
        return await api.get<UnlockProfileResponse>(`dashboard/unlockProfile/${profileId}`)
      } finally {
        setIsUnlocking(false)
      }
    },
    [api],
  )

  return { unlockProfile, isUnlocking }
}
