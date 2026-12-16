import React, { useState } from 'react'
import { useNavigate } from '@/lib/router'
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline'
import { useChat } from '../../hooks/useChat'
import { ConfirmModal } from '../forms/ConfirmModal'
import { showToast } from '../../utils/toast'

type ChatButtonProps = {
  userId: string
  userName: string
  className?: string
  variant?: 'icon' | 'button'
  children?: React.ReactNode
}

export const ChatButton: React.FC<ChatButtonProps> = ({
  userId,
  userName,
  className = '',
  variant = 'button',
  children
}) => {
  const navigate = useNavigate()
  const { checkEligibility } = useChat()
  const [checking, setChecking] = useState(false)
  const [upgradeMessage, setUpgradeMessage] = useState<string | null>(null)

  const handleChatClick = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setChecking(true)
    const eligibility = await checkEligibility(userId)
    setChecking(false)

    if (!eligibility) {
      showToast('Could not open the chat. Please try again.', 'error')
    } else if (eligibility.canChat) {
      navigate(`/messages/${userId}?name=${encodeURIComponent(userName)}`)
    } else {
      setUpgradeMessage(
        eligibility.reason === 'not_in_plan'
          ? 'Your current plan does not include starting a chat. You can still reply to anyone who writes to you.'
          : 'You need a plan to start a chat. Replying to someone who writes to you is always free.',
      )
    }
  }

  return (
    <>
      <button
        onClick={handleChatClick}
        disabled={checking}
        title={variant === 'icon' ? 'Chat' : undefined}
        className={
          children
            ? className
            : variant === 'icon'
              ? `p-2 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50 ${className}`
              : `flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`
        }
      >
        {children ??
          (variant === 'icon' ? (
            <ChatBubbleLeftRightIcon className="w-6 h-6 text-gray-700" />
          ) : (
            <>
              <ChatBubbleLeftRightIcon className="w-5 h-5" />
              <span>{checking ? 'Checking...' : 'Chat'}</span>
            </>
          ))}
      </button>
      <ConfirmModal
        open={upgradeMessage !== null}
        title={`Start a chat with ${userName}`}
        description={upgradeMessage ?? ''}
        cancelLabel="Not now"
        confirmLabel="View plans"
        onCancel={() => setUpgradeMessage(null)}
        onConfirm={() => navigate('/membership')}
      />
    </>
  )
}
