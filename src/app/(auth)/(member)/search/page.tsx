'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { SearchPage } from '@/views/SearchPage'

export default function Page() {
  return (
    <ClientOnly>
      <SearchPage />
    </ClientOnly>
  )
}
