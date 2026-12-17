'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { EditHoroscopePage } from '@/views/EditHoroscopePage'

export default function Page() {
  return (
    <ClientOnly>
      <EditHoroscopePage />
    </ClientOnly>
  )
}
