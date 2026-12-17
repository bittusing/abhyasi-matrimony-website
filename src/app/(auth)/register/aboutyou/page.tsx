'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { AboutYouPage } from '@/views/AboutYouPage'

export default function Page() {
  return (
    <ClientOnly>
      <AboutYouPage />
    </ClientOnly>
  )
}
