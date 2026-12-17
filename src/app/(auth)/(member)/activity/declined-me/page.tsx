'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { DeclinedByThemPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <DeclinedByThemPage />
    </ClientOnly>
  )
}
