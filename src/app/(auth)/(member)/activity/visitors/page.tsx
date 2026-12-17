'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { VisitorsPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <VisitorsPage />
    </ClientOnly>
  )
}
