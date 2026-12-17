'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { JustJoinedPage } from '@/views/MatchesPage'

export default function Page() {
  return (
    <ClientOnly>
      <JustJoinedPage />
    </ClientOnly>
  )
}
