'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { EditAboutPage } from '@/views/EditAboutPage'

export default function Page() {
  return (
    <ClientOnly>
      <EditAboutPage />
    </ClientOnly>
  )
}
