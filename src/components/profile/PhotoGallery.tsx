import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeftIcon, ChevronRightIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { cn } from '@/lib/cn'

type PhotoGalleryProps = { name: string; photos: Array<{ id: string; url: string }>; onClose: () => void }

const roundButton = 'absolute z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30'

/** All photos of one member over the whole screen. */
export const PhotoGallery = ({ name, photos, onClose }: PhotoGalleryProps) => {
  const rowRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [index, setIndex] = useState(0)

  const show = (target: number) => {
    const row = rowRef.current
    row?.scrollTo({ left: row.clientWidth * target, behavior: 'smooth' })
  }

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      before?.focus()
    }
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') show(Math.min(index + 1, photos.length - 1))
      if (event.key === 'ArrowLeft') show(Math.max(index - 1, 0))
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [index, onClose, photos.length])

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Photos of ${name}`} className="fixed inset-0 z-[100] bg-slate-950">
      <div
        ref={rowRef}
        onScroll={({ currentTarget: row }) => setIndex(Math.round(row.scrollLeft / row.clientWidth))}
        className="scrollbar-hide flex h-full snap-x snap-mandatory overflow-x-auto"
      >
        {photos.map(({ id, url }, position) => (
          <div key={id} className="flex h-full w-full flex-shrink-0 snap-center items-center justify-center">
            <img src={url} alt={`Photo ${position + 1} of ${name}`} className="max-h-full max-w-full object-contain" />
          </div>
        ))}
      </div>
      <span className="absolute left-4 top-5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-medium text-white">
        {index + 1} / {photos.length}
      </span>
      <button ref={closeRef} type="button" onClick={onClose} aria-label="Close photos" className={cn(roundButton, 'right-4 top-4')}>
        <XMarkIcon className="h-6 w-6" />
      </button>
      {index > 0 && (
        <button type="button" onClick={() => show(index - 1)} aria-label="Previous photo" className={cn(roundButton, 'left-4 top-1/2 -translate-y-1/2')}>
          <ChevronLeftIcon className="h-6 w-6" />
        </button>
      )}
      {index < photos.length - 1 && (
        <button type="button" onClick={() => show(index + 1)} aria-label="Next photo" className={cn(roundButton, 'right-4 top-1/2 -translate-y-1/2')}>
          <ChevronRightIcon className="h-6 w-6" />
        </button>
      )}
    </div>,
    document.body,
  )
}
