'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ActivityPage } from '@/views/ActivityPage'

export default function Page() {
  return (
    <ClientOnly>
      <ActivityPage />
    </ClientOnly>
  )
}
