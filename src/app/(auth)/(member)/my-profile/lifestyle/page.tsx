'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { EditLifestylePage } from '@/views/EditLifestylePage'

export default function Page() {
  return (
    <ClientOnly>
      <EditLifestylePage />
    </ClientOnly>
  )
}
