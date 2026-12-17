'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { AllMatchesPage } from '@/views/MatchesPage'

export default function Page() {
  return (
    <ClientOnly>
      <AllMatchesPage />
    </ClientOnly>
  )
}
