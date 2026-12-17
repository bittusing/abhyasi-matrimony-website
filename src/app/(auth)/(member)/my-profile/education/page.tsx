'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { EditEducationPage } from '@/views/EditEducationPage'

export default function Page() {
  return (
    <ClientOnly>
      <EditEducationPage />
    </ClientOnly>
  )
}
