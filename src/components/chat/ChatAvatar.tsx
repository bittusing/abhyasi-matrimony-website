import { useState } from 'react'
import { photoUrl } from '@/lib/backendUrl'

type ChatAvatarProps = { userId: string; name: string; photoId?: string | null }

export const ChatAvatar = ({ userId, name, photoId }: ChatAvatarProps) => {
  const [failed, setFailed] = useState(false)
  return photoId && !failed ? (
    <img
      src={photoUrl(userId, photoId, 160)}
      alt=""
      onError={() => setFailed(true)}
      className="h-12 w-12 flex-shrink-0 rounded-full object-cover object-top"
    />
  ) : (
    <span
      aria-hidden="true"
      className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-semibold text-brand-800"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
