'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { HelpCenterPage } from '@/views/HelpCenterPage'

export default function Page() {
  return (
    <ClientOnly>
      <HelpCenterPage />
    </ClientOnly>
  )
}
