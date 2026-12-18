'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { MemberLegalPage } from '@/views/MemberLegalPage'

export default function Page() {
  return (
    <ClientOnly>
      <MemberLegalPage pageKey="privacy" />
    </ClientOnly>
  )
}
