'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { AcceptedPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <AcceptedPage />
    </ClientOnly>
  )
}
