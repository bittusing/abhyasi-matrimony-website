'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ReceivedPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <ReceivedPage />
    </ClientOnly>
  )
}
