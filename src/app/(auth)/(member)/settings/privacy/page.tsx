'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { PrivacyPolicyPage } from '@/views/PrivacyPolicyPage'

export default function Page() {
  return (
    <ClientOnly>
      <PrivacyPolicyPage />
    </ClientOnly>
  )
}
