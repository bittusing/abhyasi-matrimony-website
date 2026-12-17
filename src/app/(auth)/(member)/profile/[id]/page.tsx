'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ProfileViewPage } from '@/views/ProfileViewPage'

export default function Page() {
  return (
    <ClientOnly>
      <ProfileViewPage />
    </ClientOnly>
  )
}
