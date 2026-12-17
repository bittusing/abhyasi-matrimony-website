'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { RegisterPage } from '@/views/RegisterPage'

export default function Page() {
  return (
    <ClientOnly>
      <RegisterPage />
    </ClientOnly>
  )
}
