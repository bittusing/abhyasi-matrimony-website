'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { EditContactPage } from '@/views/EditContactPage'

export default function Page() {
  return (
    <ClientOnly>
      <EditContactPage />
    </ClientOnly>
  )
}
