'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { DailyPicksPage } from '@/views/MatchesPage'

export default function Page() {
  return (
    <ClientOnly>
      <DailyPicksPage />
    </ClientOnly>
  )
}
