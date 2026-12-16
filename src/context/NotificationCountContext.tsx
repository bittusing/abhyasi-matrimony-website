import { createContext, useContext, type ReactNode } from 'react'
import type { useNotificationCounts } from '../hooks/useNotificationCounts'

type NotificationCounts = ReturnType<typeof useNotificationCounts>

const NotificationCountContext = createContext<NotificationCounts | undefined>(undefined)

export const useNotificationCountContext = () => {
  const context = useContext(NotificationCountContext)
  if (!context) {
    throw new Error('useNotificationCountContext must be used within NotificationCountProvider')
  }
  return context
}

export const NotificationCountProvider = ({ children, ...value }: NotificationCounts & { children: ReactNode }) => (
  <NotificationCountContext.Provider value={value}>{children}</NotificationCountContext.Provider>
)
