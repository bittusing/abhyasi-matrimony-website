'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { TopProfilesPage } from '@/views/MatchesPage'

export default function Page() {
  return (
    <ClientOnly>
      <TopProfilesPage />
    </ClientOnly>
  )
}
