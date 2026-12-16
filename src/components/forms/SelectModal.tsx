import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { cn } from '../../lib/cn'

type SelectModalProps = {
  title: string
  options: string[]
  isOpen: boolean
  selected?: string
  onClose: () => void
  onConfirm: (value: string) => void
  searchable?: boolean
}

/** A list is only worth searching when it does not fit on the screen. */
const SEARCH_FROM = 9

/** Pick one option from a list. Choosing an option saves it and closes the list. */
export const SelectModal = ({ title, options, isOpen, selected, onClose, onConfirm, searchable = true }: SelectModalProps) => {
  const [query, setQuery] = useState('')
  const selectedRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    setQuery('')
    selectedRef.current?.scrollIntoView({ block: 'center' })
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  const shown = useMemo(
    () => options.filter((option) => option.toLowerCase().includes(query.trim().toLowerCase())),
    [options, query],
  )

  if (!isOpen) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[80vh] w-full max-w-md flex-col rounded-t-2xl bg-white shadow-2xl sm:max-h-[70vh] sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 py-3 pl-5 pr-3">
          <h3 className="font-display text-lg font-semibold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        {searchable && options.length >= SEARCH_FROM && (
          <label className="relative mx-5 mt-4 block">
            <span className="sr-only">Search options</span>
            <MagnifyingGlassIcon
              className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              className="h-11 w-full rounded-lg border border-slate-300 pl-11 pr-4 text-[15px] focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </label>
        )}
        <div className="flex-1 overflow-y-auto p-3">
          {shown.map((option) => {
            const isSelected = option === selected
            return (
              <button
                key={option}
                ref={isSelected ? selectedRef : undefined}
                type="button"
                onClick={() => {
                  onConfirm(option)
                  onClose()
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[15px] transition hover:bg-slate-100',
                  isSelected ? 'font-semibold text-brand-700' : 'text-slate-800',
                )}
              >
                {option}
                {isSelected && <CheckIcon className="h-5 w-5" aria-label="Selected" />}
              </button>
            )
          })}
          {shown.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-600">
              {options.length === 0 ? 'No options to choose from yet.' : `Nothing found for "${query}".`}
            </p>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
