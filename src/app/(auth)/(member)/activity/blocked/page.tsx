'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { BlockedPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <BlockedPage />
    </ClientOnly>
  )
}
