import type { ChatMessage as ChatMessageType } from '../../types/chat'

type ChatMessageProps = { message: ChatMessageType; isOwnMessage: boolean }

export const ChatMessage = ({ message, isOwnMessage }: ChatMessageProps) => (
  <div className={`mb-2.5 flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
    <div
      className={`max-w-[78%] rounded-2xl px-4 py-2 ${
        isOwnMessage ? 'rounded-br-md bg-brand-700 text-white' : 'rounded-bl-md bg-white text-slate-900 shadow-sm'
      }`}
    >
      <p className="whitespace-pre-line break-words text-[15px] leading-6">{message.message}</p>
      <p className={`text-right text-[11px] ${isOwnMessage ? 'text-white/80' : 'text-slate-500'}`}>
        {new Date(message.createdAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
      </p>
    </div>
    {message.failure && (
      <p role="alert" className="mt-1 max-w-[78%] text-right text-xs font-medium text-red-700">
        Not sent. {message.failure}
      </p>
    )}
  </div>
)
