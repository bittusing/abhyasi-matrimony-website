'use client'

import dynamic from 'next/dynamic'

const ChatListPage = dynamic(() => import('@/views/ChatListPage').then((m) => m.ChatListPage), { ssr: false })

export default function Page() {
  return <ChatListPage />
}
