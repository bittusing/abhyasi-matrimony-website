import { useEffect, useRef, useState } from 'react'
import { ChevronLeftIcon } from '@heroicons/react/24/outline'
import { Link, useParams, useSearchParams } from '@/lib/router'
import { ChatAvatar } from '../components/chat/ChatAvatar'
import { ChatInput } from '../components/chat/ChatInput'
import { ChatMessage } from '../components/chat/ChatMessage'
import { Spinner } from '../components/common/Spinner'
import { useMember } from '../context/MemberContext'
import { useChat } from '../hooks/useChat'
import { useSocket } from '../hooks/useSocket'
import type {
  ChatErrorEvent,
  ChatHistoryResponse,
  ChatMessage as ChatMessageType,
  MessageSentEvent,
  OnlineUsersEvent,
  TypingEvent,
  UserStatusEvent,
} from '../types/chat'

export const ChatPage = () => {
  const { userId = '' } = useParams<{ userId: string }>()
  const [searchParams] = useSearchParams()
  const { member } = useMember()
  const { socket, isConnected } = useSocket()
  const { getChatHistory } = useChat()

  const [otherMember, setOtherMember] = useState<ChatHistoryResponse['member']>(null)
  const [messages, setMessages] = useState<ChatMessageType[] | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const [isOnline, setIsOnline] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const name = otherMember?.userName ?? searchParams.get('name') ?? 'Member'

  useEffect(() => {
    setMessages(null)
    setIsOnline(false)
    setIsTyping(false)
    setOtherMember(null)
    void getChatHistory(userId).then((history) => {
      setMessages(history?.messages ?? [])
      setOtherMember(history?.member ?? null)
    })
  }, [userId, getChatHistory])

  useEffect(() => {
    if (!socket || !userId) return

    const onMessage = (message: ChatMessageType) => {
      // This event also fires for chats with other members
      if (String(message.sender_id) !== userId) return
      setMessages((current = []) =>
        current?.some(({ _id }) => _id === message._id) ? current : [...(current ?? []), message],
      )
      socket.emit('mark_as_read', { senderId: userId })
    }
    // Our own message is already shown; give it the ID that the server saved it with.
    const onSent = ({ tempId, ...sent }: MessageSentEvent) => {
      if (String(sent.receiver_id) !== userId) return
      setMessages((current) => {
        if (!current || current.some(({ _id }) => _id === sent._id)) return current
        const isShown = Boolean(tempId) && current.some((message) => message.tempId === tempId)
        return isShown
          ? current.map((message) => (message.tempId === tempId ? { ...message, _id: sent._id, tempId: undefined } : message))
          : [...current, sent] // Written in another tab
      })
    }
    const onError = ({ message: failure, tempId }: ChatErrorEvent) =>
      tempId &&
      setMessages(
        (current) => current?.map((message) => (message.tempId === tempId ? { ...message, failure } : message)) ?? null,
      )
    const onTyping = (event: TypingEvent) => event.userId === userId && setIsTyping(event.isTyping)
    const onOnline = (event: UserStatusEvent) => event.userId === userId && setIsOnline(true)
    const onOffline = (event: UserStatusEvent) => event.userId === userId && setIsOnline(false)

    const onOnlineUsers = ({ userIds }: OnlineUsersEvent) => userIds.includes(userId) && setIsOnline(true)
    const onConnect = () => {
      socket.emit('watch_user', { userId })
      socket.emit('mark_as_read', { senderId: userId })
    }

    socket.on('connect', onConnect)
    socket.on('error', onError)
    socket.on('online_users', onOnlineUsers)
    socket.on('receive_message', onMessage)
    socket.on('message_sent', onSent)
    socket.on('user_typing', onTyping)
    socket.on('user_online', onOnline)
    socket.on('user_offline', onOffline)
    if (socket.connected) onConnect()

    return () => {
      socket.off('connect', onConnect)
      socket.off('error', onError)
      socket.off('online_users', onOnlineUsers)
      socket.off('receive_message', onMessage)
      socket.off('message_sent', onSent)
      socket.off('user_typing', onTyping)
      socket.off('user_online', onOnline)
      socket.off('user_offline', onOffline)
    }
  }, [socket, userId])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages])

  const send = (text: string) => {
    if (!socket) return
    const tempId = Date.now().toString()
    setMessages((current) => [
      ...(current ?? []),
      {
        _id: tempId,
        tempId,
        sender_id: member._id,
        receiver_id: userId,
        message: text,
        messageType: 'text',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ])
    socket.emit('send_message', { receiverId: userId, message: text, messageType: 'text', tempId })
  }

  return (
    <section className="flex h-[calc(100dvh-96px)] flex-col overflow-hidden rounded-2xl bg-white shadow-sm max-lg:mb-[-80px] lg:h-[calc(100dvh-136px)]">
      <header className="flex items-center gap-3 border-b border-slate-200 px-3 py-3">
        <Link
          to="/messages"
          aria-label="Back to all chats"
          className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </Link>
        <Link to={`/profile/${userId}`} className="flex min-w-0 items-center gap-3">
          <ChatAvatar key={otherMember?.photoId} userId={userId} name={name} photoId={otherMember?.photoId} />
          <span className="min-w-0">
            <h1 className="truncate font-semibold text-slate-900">{name}</h1>
            <span className="block text-sm text-slate-600">
              {isTyping ? 'typing…' : isOnline ? 'Online' : 'View profile'}
            </span>
          </span>
        </Link>
      </header>

      {!isConnected && messages !== null && (
        <p role="status" className="bg-accent-50 px-4 py-2 text-center text-sm text-accent-900">
          Reconnecting. Your messages will send once you are back online.
        </p>
      )}

      <div ref={listRef} className="flex-1 overflow-y-auto bg-slate-50 px-4 py-5">
        {messages === null ? (
          <Spinner label="Loading messages" className="py-16" />
        ) : messages.length === 0 ? (
          <p className="py-16 text-center text-sm text-slate-600">Say hello to {name} to start the conversation.</p>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message._id}
              message={message}
              isOwnMessage={String(message.sender_id) === member._id}
            />
          ))
        )}
      </div>

      <ChatInput
        onSend={send}
        onTyping={(typing) => socket?.emit('typing', { receiverId: userId, isTyping: typing })}
        disabled={!socket || !isConnected}
      />
    </section>
  )
}
