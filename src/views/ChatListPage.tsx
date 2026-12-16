import { useEffect, useState } from 'react'
import { Link } from '@/lib/router'
import { ChatAvatar } from '../components/chat/ChatAvatar'
import { Spinner } from '../components/common/Spinner'
import { EmptyState } from '../components/member/MatchList'
import { PageHeader } from '../components/member/PageHeader'
import { useChat } from '../hooks/useChat'
import type { ChatConversation } from '../types/chat'

const formatTime = (time?: string) => {
  if (!time) return ''
  const date = new Date(time)
  const isToday = date.toDateString() === new Date().toDateString()
  return isToday
    ? date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export const ChatListPage = () => {
  const { getChatList } = useChat()
  const [conversations, setConversations] = useState<ChatConversation[] | null>(null)

  useEffect(() => {
    void getChatList().then(setConversations)
  }, [getChatList])

  return (
    <>
      <PageHeader title="Messenger" />
      {conversations === null ? (
        <Spinner label="Loading chats" className="py-16" />
      ) : conversations.length === 0 ? (
        <EmptyState
          title="No chats yet"
          action={
            <Link to="/matches" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
              See your matches
            </Link>
          }
        >
          Open a match and tap Chat to start talking.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-sm">
          {conversations.map((chat) => (
            <li key={chat.userId}>
              <Link
                to={`/messages/${chat.userId}?name=${encodeURIComponent(chat.userName)}`}
                className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50"
              >
                <ChatAvatar userId={chat.userId} name={chat.userName} photoId={chat.photoId} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{chat.userName}</p>
                  <p
                    className={`truncate text-sm ${chat.unreadCount > 0 ? 'font-semibold text-slate-900' : 'text-slate-600'}`}
                  >
                    {chat.isLastMessageFromMe && 'You: '}
                    {chat.lastMessage}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-xs text-slate-500">{formatTime(chat.lastMessageTime)}</span>
                  {chat.unreadCount > 0 && (
                    <span className="rounded-full bg-brand-600 px-2 text-xs font-semibold leading-5 text-white">
                      {chat.unreadCount}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
