'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { MyProfilePage } from '@/views/MyProfilePage'

export default function Page() {
  return (
    <ClientOnly>
      <MyProfilePage />
    </ClientOnly>
  )
}
