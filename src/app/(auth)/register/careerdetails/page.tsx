'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { CareerDetailsPage } from '@/views/CareerDetailsPage'

export default function Page() {
  return (
    <ClientOnly>
      <CareerDetailsPage />
    </ClientOnly>
  )
}
