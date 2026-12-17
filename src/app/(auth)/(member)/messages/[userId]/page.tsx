'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ChatPage } from '@/views/ChatPage'

export default function Page() {
  return (
    <ClientOnly>
      <ChatPage />
    </ClientOnly>
  )
}
