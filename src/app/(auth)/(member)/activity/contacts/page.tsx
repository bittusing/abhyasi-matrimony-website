'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ContactsPage } from '@/views/ActivityListsPage'

export default function Page() {
  return (
    <ClientOnly>
      <ContactsPage />
    </ClientOnly>
  )
}
