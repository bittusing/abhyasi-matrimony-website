'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { EditProfileBasicPage } from '@/views/EditProfileBasicPage'

export default function Page() {
  return (
    <ClientOnly>
      <EditProfileBasicPage />
    </ClientOnly>
  )
}
