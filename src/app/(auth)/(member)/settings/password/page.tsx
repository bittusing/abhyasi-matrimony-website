'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ChangePasswordPage } from '@/views/ChangePasswordPage'

export default function Page() {
  return (
    <ClientOnly>
      <ChangePasswordPage />
    </ClientOnly>
  )
}
