'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { IgnoredPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <IgnoredPage />
    </ClientOnly>
  )
}
