import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { CheckIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { cn } from '../../lib/cn'
import { Button } from '../common/Button'

export type PickerOption = { value: string; label: string }

type PickerDialogProps = {
  title: string
  options: PickerOption[]
  /** The values that are chosen now */
  selected: string[]
  /** Several options can be chosen; the list stays open until "Done" */
  multiple?: boolean
  searchable?: boolean
  onPick: (value: string) => void
  onClose: () => void
}

/** A list is only worth searching when it does not fit on the screen. */
const SEARCH_FROM = 9

/** The part of the screen that an on-screen keyboard does not cover. */
const useVisibleArea = () => {
  const [area, setArea] = useState(() => readVisibleArea())
  useEffect(() => {
    const view = window.visualViewport
    if (!view) return
    const update = () => setArea(readVisibleArea())
    view.addEventListener('resize', update)
    view.addEventListener('scroll', update)
    return () => {
      view.removeEventListener('resize', update)
      view.removeEventListener('scroll', update)
    }
  }, [])
  return area
}

const readVisibleArea = () => {
  const view = window.visualViewport
  return view ? { top: view.offsetTop, height: view.height } : undefined
}

/** Options that start with what was typed come before those that only contain it. */
const matching = (options: PickerOption[], query: string) => {
  const wanted = query.trim().toLowerCase()
  if (!wanted) return options
  const starts: PickerOption[] = []
  const contains: PickerOption[] = []
  for (const option of options) {
    const label = option.label.toLowerCase()
    if (label.startsWith(wanted)) starts.push(option)
    else if (label.includes(wanted)) contains.push(option)
  }
  return [...starts, ...contains]
}

/**
 * The list behind every drop-down: a box of fixed height with its own scroll and a search field.
 * It opens above everything (also above another dialog) and stays clear of the phone's keyboard.
 */
export const PickerDialog = ({ title, options, selected, multiple = false, searchable = true, onPick, onClose }: PickerDialogProps) => {
  const [query, setQuery] = useState('')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const area = useVisibleArea()
  const long = searchable && options.length >= SEARCH_FROM
  const shown = useMemo(() => matching(options, query), [options, query])

  useEffect(() => {
    const dialog = dialogRef.current
    const { overflow } = document.body.style
    dialog?.showModal()
    document.body.style.overflow = 'hidden' // the page behind stays where it is
    // The list starts at the option that is already chosen.
    const list = listRef.current
    const chosen = list?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (list && chosen) list.scrollTop = chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2
    // On phones the keyboard would cover half of the list before anything is typed.
    if (window.matchMedia('(pointer: fine)').matches) searchRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      dialog?.close()
    }
  }, [])

  // A new search starts at the top of its results.
  useEffect(() => {
    if (query) listRef.current?.scrollTo({ top: 0 })
  }, [query])

  const onKeys = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && event.target === searchRef.current && query.trim() && shown.length) {
      event.preventDefault()
      onPick(shown[0].value)
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])]
    const next = items.indexOf(document.activeElement as HTMLButtonElement) + (event.key === 'ArrowDown' ? 1 : -1)
    if (next < 0) searchRef.current?.focus()
    else items[Math.min(next, items.length - 1)]?.focus()
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }}
      // A list opened from inside another dialog must not close that one too.
      onMouseDown={(event) => event.stopPropagation()}
      className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-slate-900 backdrop:bg-slate-950/50"
      style={area && { top: area.top, height: area.height }}
    >
      <div
        className="flex h-full items-end justify-center sm:items-center sm:p-4"
        onMouseDown={(event) => event.target === event.currentTarget && onClose()}
        onKeyDown={onKeys}
      >
        <div
          className={cn(
            'flex max-h-[calc(100%-0.5rem)] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-full sm:rounded-2xl',
            long && 'h-[34rem]',
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 py-3 pl-5 pr-3">
            <h3 id={titleId} className="font-display text-lg font-semibold">
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          {long && (
            <label className="relative mx-5 mt-4 block">
              <span className="sr-only">Search options</span>
              <MagnifyingGlassIcon
                className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                ref={searchRef}
                type="search"
                autoComplete="off"
                enterKeyHint="done"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                className="h-11 w-full rounded-lg border border-slate-300 pl-11 pr-4 text-base focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </label>
          )}
          <div
            ref={listRef}
            role="listbox"
            aria-labelledby={titleId}
            aria-multiselectable={multiple || undefined}
            className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-3"
          >
            {shown.map((option, index) => {
              const chosen = selected.includes(option.value)
              return (
                <button
                  key={`${option.value}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={chosen}
                  onClick={() => onPick(option.value)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left text-[15px] transition hover:bg-slate-100 focus-visible:bg-slate-100 focus-visible:outline-none',
                    chosen ? 'font-semibold text-brand-700' : 'text-slate-800',
                  )}
                >
                  <span className="min-w-0 break-words">{option.label}</span>
                  {multiple ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border',
                        chosen ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300',
                      )}
                    >
                      {chosen && <CheckIcon className="h-4 w-4 stroke-[3]" />}
                    </span>
                  ) : (
                    chosen && <CheckIcon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  )}
                </button>
              )
            })}
            {shown.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-600">
                {options.length === 0 ? 'No options to choose from yet.' : `Nothing found for "${query}".`}
              </p>
            )}
          </div>
          {multiple && (
            <div className="border-t border-slate-200 p-3">
              <Button type="button" fullWidth onClick={onClose}>
                {selected.length ? `Done (${selected.length} chosen)` : 'Done'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
