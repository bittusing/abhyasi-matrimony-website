'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { VerificationPendingPage } from '@/views/VerificationPendingPage'

export default function Page() {
  return (
    <ClientOnly>
      <VerificationPendingPage />
    </ClientOnly>
  )
}
