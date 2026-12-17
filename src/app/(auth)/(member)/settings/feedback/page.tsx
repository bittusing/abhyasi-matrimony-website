'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { FeedbackPage } from '@/views/FeedbackPage'

export default function Page() {
  return (
    <ClientOnly>
      <FeedbackPage />
    </ClientOnly>
  )
}
