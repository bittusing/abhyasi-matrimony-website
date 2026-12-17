'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { MembershipPage } from '@/views/MembershipPage'

export default function Page() {
  return (
    <ClientOnly>
      <MembershipPage />
    </ClientOnly>
  )
}
