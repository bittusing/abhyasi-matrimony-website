import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

const slides = ['/banner11.jpg', '/banner1.jpg', '/banner2.jpg', '/banner3.jpg']
const SECONDS_PER_SLIDE = 6

/** Weddings in the Heartfulness family. */
export const BannerSlider = () => {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setTimeout(() => setActive((active + 1) % slides.length), SECONDS_PER_SLIDE * 1000)
    return () => window.clearTimeout(timer)
  }, [active, paused])

  return (
    <section
      aria-label="Heartfulness weddings"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mb-4 h-44 overflow-hidden rounded-2xl bg-slate-200 shadow-sm sm:h-60"
    >
      {slides.map((src, index) => (
        <img
          key={src}
          src={src}
          alt="A couple married in the presence of Daaji"
          aria-hidden={index !== active}
          loading={index === 0 ? 'eager' : 'lazy'}
          className={cn(
            'absolute inset-0 h-full w-full object-cover object-[50%_18%] transition-opacity duration-700 motion-reduce:transition-none',
            index === active ? 'opacity-100' : 'opacity-0',
          )}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-slate-950/50 to-transparent pt-8">
        {slides.map((src, index) => (
          <button
            key={src}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Photo ${index + 1} of ${slides.length}`}
            aria-current={index === active}
            className="flex h-9 min-w-9 items-center justify-center"
          >
            <span className={cn('block h-1.5 rounded-full bg-white transition-all', index === active ? 'w-5' : 'w-1.5 opacity-60')} />
          </button>
        ))}
      </div>
    </section>
  )
}
