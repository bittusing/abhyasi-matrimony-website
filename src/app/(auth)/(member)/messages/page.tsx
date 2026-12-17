'use client'

import { ClientOnly } from '@/lib/ClientOnly'
import { ChatListPage } from '@/views/ChatListPage'

export default function Page() {
  return (
    <ClientOnly>
      <ChatListPage />
    </ClientOnly>
  )
}
