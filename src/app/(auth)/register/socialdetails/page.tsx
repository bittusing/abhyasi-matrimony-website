'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { SocialDetailsPage } from '@/views/SocialDetailsPage'

export default function Page() {
  return (
    <ClientOnly>
      <SocialDetailsPage />
    </ClientOnly>
  )
}
