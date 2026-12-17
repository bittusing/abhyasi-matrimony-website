'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ForgotPasswordPage } from '@/views/ForgotPasswordPage'

export default function Page() {
  return (
    <ClientOnly>
      <ForgotPasswordPage />
    </ClientOnly>
  )
}
