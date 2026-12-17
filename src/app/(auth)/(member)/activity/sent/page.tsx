'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { SentPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <SentPage />
    </ClientOnly>
  )
}
