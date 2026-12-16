import { useState } from 'react'
import { getGenderPlaceholder } from '../../utils/imagePlaceholders'

type MemberPhotoProps = {
  src?: string | null
  gender?: string
  alt: string
  className?: string
}

/** A member's photo, or a neutral picture when there is none or it fails to load. */
export const MemberPhoto = ({ src, gender, alt, className }: MemberPhotoProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  return (
    <img
      src={src && src !== failedSrc ? src : getGenderPlaceholder(gender)}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src ?? null)}
      className={className}
    />
  )
}
