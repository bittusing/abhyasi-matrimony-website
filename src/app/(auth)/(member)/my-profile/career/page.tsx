'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { EditCareerPage } from '@/views/EditCareerPage'

export default function Page() {
  return (
    <ClientOnly>
      <EditCareerPage />
    </ClientOnly>
  )
}
