'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { SRCMDetailsPage } from '@/views/SRCMDetailsPage'

export default function Page() {
  return (
    <ClientOnly>
      <SRCMDetailsPage />
    </ClientOnly>
  )
}
