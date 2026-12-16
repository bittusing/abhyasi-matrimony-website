// Chat Types
export type ChatMessage = {
  _id: string
  tempId?: string  // For optimistic updates
  /** The server refused the message: why */
  failure?: string
  sender_id: string
  receiver_id: string
  message: string
  messageType: 'text'
  isRead: boolean
  createdAt: string
  updatedAt?: string
}

export type ChatConversation = {
  userId: string
  userName: string
  lastMessage: string
  unreadCount: number
  isLastMessageFromMe: boolean
  lastMessageTime?: string
  photoId?: string | null
}

export type ChatEligibility = {
  canChat: boolean
  alreadyInitiated: boolean
  reason?: 'membership_expired' | 'not_in_plan'
}

export type ChatHistoryResponse = {
  /** Who the chat is with; null when that member is no longer here */
  member: Pick<ChatConversation, 'userName' | 'photoId'> | null
  messages: ChatMessage[]
  hasMore: boolean
}

export type SendMessagePayload = {
  receiverId: string
  message: string
  messageType: 'text'
  tempId?: string  // For matching optimistic updates
}

export type TypingPayload = {
  receiverId: string
  isTyping: boolean
}

export type MarkAsReadPayload = {
  senderId: string
}

export type MessageSentEvent = ChatMessage & {
  tempId?: string  // For matching optimistic updates
}

export type ChatErrorEvent = {
  message: string
  tempId?: string
}

/** Members we have a chat with who are online now */
export type OnlineUsersEvent = {
  userIds: string[]
}

export type TypingEvent = {
  userId: string
  isTyping: boolean
}

export type UserStatusEvent = {
  userId: string
}
