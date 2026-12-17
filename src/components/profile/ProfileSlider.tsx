import { useCallback, useEffect, useLayoutEffect, useRef, type ReactNode, type TouchEvent } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'
import { cn } from '@/lib/cn'

type ProfileSliderProps = {
  id: string
  previous?: string
  next?: string
  /** Called when another profile has moved into view */
  onSlide: (id: string) => void
  children: (id: string) => ReactNode
}

const DURATION = 350
const HEADER_HEIGHT = 64
const TYPING = 'input, textarea, select, [role="dialog"], [contenteditable="true"]'

const arrowClass =
  'absolute top-0 flex h-14 w-8 items-center justify-center bg-slate-900/55 text-white transition hover:bg-slate-900/80 sm:h-9 sm:w-9 sm:rounded-full sm:bg-slate-900/80 sm:shadow-lg sm:hover:bg-slate-900'

/** One profile at a time. Arrows, arrow keys and a swipe move to the next or previous one. */
export const ProfileSlider = ({ id, previous, next, onSlide, children }: ProfileSliderProps) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const moving = useRef(false)
  const timer = useRef<number>(undefined)
  const touch = useRef<{ x: number; y: number; at: number; dragging: boolean } | null>(null)

  const place = (offset: string, animated: boolean) => {
    const track = trackRef.current
    if (!track) return
    track.style.transition = animated ? `transform ${DURATION}ms cubic-bezier(0.25, 0.8, 0.35, 1)` : 'none'
    track.style.transform = offset ? `translateX(${offset})` : 'none'
  }

  /** The neighbours start at the top of the screen, however far this profile is scrolled. */
  const alignNeighbours = () => {
    const track = trackRef.current
    if (!track) return
    const hidden = Math.max(0, HEADER_HEIGHT - track.getBoundingClientRect().top)
    track.style.setProperty('--neighbour-top', `${hidden}px`)
  }

  const slide = useCallback(
    (step: 1 | -1) => {
      const target = step === 1 ? next : previous
      if (!target || moving.current) return
      moving.current = true
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      alignNeighbours()
      if (!still) place(`${-step * 100}%`, true)
      timer.current = window.setTimeout(() => onSlide(target), still ? 0 : DURATION)
    },
    [next, onSlide, previous],
  )

  // The profile that moved in becomes the one in the middle, before anything is painted.
  const shown = useRef(id)
  useLayoutEffect(() => {
    if (shown.current === id) return
    shown.current = id
    moving.current = false
    place('', false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [id])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return
      if ((event.target as Element | null)?.closest?.(TYPING) || document.querySelector('[role="dialog"]')) return
      if (event.key === 'ArrowRight') slide(1)
      if (event.key === 'ArrowLeft') slide(-1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [slide])

  const onTouchStart = (event: TouchEvent) => {
    const { clientX: x, clientY: y } = event.touches[0]
    touch.current = event.touches.length === 1 && !moving.current ? { x, y, at: Date.now(), dragging: false } : null
  }

  const onTouchMove = (event: TouchEvent) => {
    const start = touch.current
    if (!start) return
    const dx = event.touches[0].clientX - start.x
    const dy = event.touches[0].clientY - start.y
    if (!start.dragging) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) touch.current = null
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.5) return
      start.dragging = true
      alignNeighbours()
    }
    // With nobody on that side the page follows only a little.
    place(`${(dx < 0 ? next : previous) ? dx : dx / 5}px`, false)
  }

  const onTouchEnd = (event: TouchEvent) => {
    const start = touch.current
    touch.current = null
    if (!start?.dragging) return
    const dx = event.changedTouches[0].clientX - start.x
    const width = trackRef.current?.clientWidth ?? window.innerWidth
    const isFlick = Math.abs(dx) > 40 && Date.now() - start.at < 300
    const target = dx < 0 ? next : previous
    if (event.type === 'touchend' && target && (isFlick || Math.abs(dx) > width / 4)) slide(dx < 0 ? 1 : -1)
    else place('0px', true)
  }

  const ids = [previous, id, next].filter((each): each is string => Boolean(each))

  return (
    <div className="relative">
      {(previous || next) && (
        <div className="pointer-events-none absolute inset-x-0 top-[170px] z-20 h-0 sm:sticky sm:top-[calc(50vh-18px)] [&>button]:pointer-events-auto">
          {previous && (
            <button type="button" onClick={() => slide(-1)} aria-label="Previous profile" className={cn(arrowClass, 'left-0 rounded-r-full sm:-left-4')}>
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
          )}
          {next && (
            <button type="button" onClick={() => slide(1)} aria-label="Next profile" className={cn(arrowClass, 'right-0 rounded-l-full sm:-right-4')}>
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
      <div
        className="touch-pan-y overflow-hidden rounded-xl supports-[overflow:clip]:overflow-clip"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <div ref={trackRef} className="relative">
          {ids.map((each) => (
            <div
              key={each}
              inert={each !== id}
              className={each === id ? 'relative' : cn('absolute inset-x-0 top-[var(--neighbour-top,0px)]', each === next ? 'translate-x-full' : '-translate-x-full')}
            >
              {children(each)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
