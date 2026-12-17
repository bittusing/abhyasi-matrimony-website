'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { DeleteProfilePage } from '@/views/DeleteProfilePage'

export default function Page() {
  return (
    <ClientOnly>
      <DeleteProfilePage />
    </ClientOnly>
  )
}
