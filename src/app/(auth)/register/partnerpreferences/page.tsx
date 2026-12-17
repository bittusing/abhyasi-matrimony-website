'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { PartnerPreferencesPage } from '@/views/PartnerPreferencesPage'

export default function Page() {
  return (
    <ClientOnly>
      <PartnerPreferencesPage />
    </ClientOnly>
  )
}
