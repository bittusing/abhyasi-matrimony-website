'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { PersonalDetailsPage } from '@/views/PersonalDetailsPage'

export default function Page() {
  return (
    <ClientOnly>
      <PersonalDetailsPage />
    </ClientOnly>
  )
}
