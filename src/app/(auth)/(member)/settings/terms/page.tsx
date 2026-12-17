'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { TermsConditionsPage } from '@/views/TermsConditionsPage'

export default function Page() {
  return (
    <ClientOnly>
      <TermsConditionsPage />
    </ClientOnly>
  )
}
