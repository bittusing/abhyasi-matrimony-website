'use client'

import dynamic from 'next/dynamic'

const ChatPage = dynamic(() => import('@/views/ChatPage').then((m) => m.ChatPage), { ssr: false })

export default function Page() {
  return <ChatPage />
}
