'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { DeclinedPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <DeclinedPage />
    </ClientOnly>
  )
}
