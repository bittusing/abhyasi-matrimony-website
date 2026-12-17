'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ShortlistedPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <ShortlistedPage />
    </ClientOnly>
  )
}
