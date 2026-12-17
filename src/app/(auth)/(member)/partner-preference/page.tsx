'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { PartnerPreferenceEditPage } from '@/views/PartnerPreferenceEditPage'

export default function Page() {
  return (
    <ClientOnly>
      <PartnerPreferenceEditPage />
    </ClientOnly>
  )
}
