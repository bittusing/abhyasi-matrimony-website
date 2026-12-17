'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { FamilyDetailsPage } from '@/views/FamilyDetailsPage'

export default function Page() {
  return (
    <ClientOnly>
      <FamilyDetailsPage />
    </ClientOnly>
  )
}
