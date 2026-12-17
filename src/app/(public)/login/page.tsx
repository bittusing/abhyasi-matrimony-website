'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { LoginPage } from '@/views/LoginPage'

export default function Page() {
  return (
    <ClientOnly>
      <LoginPage />
    </ClientOnly>
  )
}
