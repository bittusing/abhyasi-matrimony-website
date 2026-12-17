'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { EditFamilyPage } from '@/views/EditFamilyPage'

export default function Page() {
  return (
    <ClientOnly>
      <EditFamilyPage />
    </ClientOnly>
  )
}
