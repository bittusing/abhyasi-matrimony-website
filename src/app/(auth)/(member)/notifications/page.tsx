'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { NotificationPage } from '@/views/NotificationPage'

export default function Page() {
  return (
    <ClientOnly>
      <NotificationPage />
    </ClientOnly>
  )
}
