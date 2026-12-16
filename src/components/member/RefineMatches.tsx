import { useEffect, useRef, useState } from 'react'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { cn } from '@/lib/cn'
import { useApiClient } from '../../hooks/useApiClient'
import { countFilters, isRange, withFilter } from '../../hooks/useMatchFilters'
import type { FilterGroup, FilterOption, FilterRange, MatchFilters, MatchListName } from '../../types/filters'
import { Button } from '../common/Button'
import { Spinner } from '../common/Spinner'

type Panel = { total: number; groups: FilterGroup[] }

type RefineMatchesProps = {
  list: MatchListName
  query: string
  filters: MatchFilters
  onApply: (filters: MatchFilters) => void
  onClose: () => void
}

/** Long lists such as caste or occupation get a search field. */
const SEARCH_FROM = 12

const chosenIn = (filters: MatchFilters, key: string) => {
  const value = filters[key]
  return Array.isArray(value) ? value : []
}

const countIn = (filters: MatchFilters, group: FilterGroup) =>
  group.type === 'range'
    ? group.fields.filter(({ key }) => filters[key]).length
    : chosenIn(filters, group.key).length

type CheckRowProps = {
  label: string
  count?: number
  checked: boolean
  partly?: boolean
  strong?: boolean
  indent?: boolean
  onChange: () => void
}

const CheckRow = ({ label, count, checked, partly, strong, indent, onChange }: CheckRowProps) => (
  <label
    className={cn(
      'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-[15px] text-slate-800 transition hover:bg-slate-50',
      indent && 'pl-8',
      (strong || checked) && 'font-semibold text-slate-900',
    )}
  >
    <input
      type="checkbox"
      checked={checked}
      ref={(element) => {
        if (element) element.indeterminate = Boolean(partly) && !checked
      }}
      onChange={onChange}
      className="h-[18px] w-[18px] flex-shrink-0 accent-brand-600"
    />
    <span className="min-w-0 flex-1 break-words">
      {label}
      {count !== undefined && <span className="font-normal text-slate-500"> ({count})</span>}
    </span>
  </label>
)

type OptionsProps = {
  group: Extract<FilterGroup, { type: 'options' }>
  chosen: string[]
  onChange: (values: string[]) => void
}

const Options = ({ group, chosen, onChange }: OptionsProps) => {
  const [term, setTerm] = useState('')
  const { options, any, title } = group
  const shown = options.filter(({ label }) => label.toLowerCase().includes(term.trim().toLowerCase()))
  const toggle = (value: string) =>
    onChange(chosen.includes(value) ? chosen.filter((each) => each !== value) : [...chosen, value])

  const row = (option: FilterOption, indent = false) => (
    <CheckRow
      key={option.value}
      label={option.label}
      count={option.count}
      checked={chosen.includes(option.value)}
      indent={indent}
      onChange={() => toggle(option.value)}
    />
  )

  const groups = [...new Set(options.map((option) => option.group).filter(Boolean))] as string[]

  return (
    <>
      {options.length >= SEARCH_FROM && (
        <label className="relative mb-2 block">
          <span className="sr-only">Search in {title.toLowerCase()}</span>
          <MagnifyingGlassIcon
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </label>
      )}
      {!term && <CheckRow label={any} checked={chosen.length === 0} onChange={() => onChange([])} />}
      {groups.length > 0
        ? groups.map((name) => {
            const members = shown.filter((option) => option.group === name)
            if (members.length === 0) return null
            const values = members.map(({ value }) => value)
            const picked = values.filter((value) => chosen.includes(value))
            const all = picked.length === values.length
            const others = chosen.filter((value) => !values.includes(value))
            return (
              <div key={name} className="border-t border-slate-100 py-1 first:border-0">
                <CheckRow
                  strong
                  label={name}
                  count={members.reduce((sum, { count }) => sum + count, 0)}
                  checked={all}
                  partly={picked.length > 0}
                  onChange={() => onChange(all ? others : [...others, ...values])}
                />
                {members.map((option) => row(option, true))}
              </div>
            )
          })
        : shown.map((option) => row(option))}
      {options.length === 0 && <p className="px-2 py-3 text-sm text-slate-600">No match has filled this in yet.</p>}
      {options.length > 0 && shown.length === 0 && <p className="px-2 py-3 text-sm text-slate-600">Nothing found.</p>}
    </>
  )
}

const selectClass =
  'w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3 pr-9 text-[15px] text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200'

type RangeProps = {
  group: Extract<FilterGroup, { type: 'range' }>
  filters: MatchFilters
  onChange: (key: string, range: FilterRange) => void
}

const Ranges = ({ group, filters, onChange }: RangeProps) => (
  <div className="space-y-6 p-2">
    {group.fields.map(({ key, title, options }) => {
      const current = filters[key]
      const { min, max } = isRange(current) ? current : {}
      const select = (name: 'min' | 'max', value?: number) => (
        <label className="block text-sm font-medium text-slate-700">
          <span className="mb-1.5 block">{name === 'min' ? 'Minimum' : 'Maximum'}</span>
          <select
            className={selectClass}
            value={value ?? ''}
            onChange={(event) =>
              onChange(key, { min, max, [name]: event.target.value ? Number(event.target.value) : undefined })
            }
          >
            <option value="">Any</option>
            {options
              .filter((option) => (name === 'min' ? !max || option.value <= max : !min || option.value >= min))
              .map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
          </select>
        </label>
      )
      return (
        <fieldset key={key} className="space-y-4">
          <legend className={cn('mb-3 text-[15px] font-semibold text-slate-900', group.fields.length === 1 && 'sr-only')}>
            {title}
          </legend>
          {select('min', min)}
          {select('max', max)}
        </fieldset>
      )
    })}
  </div>
)

/** The filter panel: categories on the left, their options with the number of matches on the right. */
export const RefineMatches = ({ list, query, filters, onApply, onClose }: RefineMatchesProps) => {
  const { post } = useApiClient()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState(filters)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [selected, setSelected] = useState('smart')
  const [updating, setUpdating] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const dialog = dialogRef.current
    const { overflow } = document.body.style
    dialog?.showModal()
    document.body.style.overflow = 'hidden' // the page behind stays where it is
    return () => {
      document.body.style.overflow = overflow
      dialog?.close()
    }
  }, [])

  // Every choice changes the numbers beside the other options.
  useEffect(() => {
    let current = true
    setUpdating(true)
    setFailed(false)
    post<unknown, Panel>('dashboard/matchFilters', { list, q: query, filters: draft })
      .then((next) => current && setPanel(next))
      .catch(() => current && setFailed(true))
      .finally(() => current && setUpdating(false))
    return () => {
      current = false
    }
  }, [post, list, query, draft, attempt])

  const group = panel?.groups.find(({ key }) => key === selected) ?? panel?.groups[0]
  const choose = (key: string) => {
    setSelected(key)
    optionsRef.current?.scrollTo({ top: 0 })
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="refine-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0 text-slate-900 backdrop:bg-slate-950/50 sm:m-auto sm:h-[min(660px,92dvh)] sm:w-[600px] sm:rounded-2xl"
    >
      <div className="flex h-full flex-col bg-white">
        <header className="flex items-center gap-2 border-b border-slate-200 py-3 pl-5 pr-3">
          <h2 id="refine-title" className="flex-1 font-display text-xl font-semibold">
            Refine matches
          </h2>
          <button
            type="button"
            onClick={() => setDraft({})}
            disabled={countFilters(draft) === 0}
            className="rounded-full px-3 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:text-slate-400"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </header>

        {!panel || !group ? (
          <div className="flex flex-1 items-center justify-center p-6 text-center">
            {failed ? (
              <div>
                <p className="mb-4 text-[15px] text-slate-700">The filters could not be loaded.</p>
                <Button onClick={() => setAttempt((number) => number + 1)}>Try again</Button>
              </div>
            ) : (
              <Spinner label="Loading filters" />
            )}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1">
            <nav aria-label="Filters" className="w-[38%] max-w-[210px] flex-shrink-0 overflow-y-auto bg-slate-100 pb-4">
              {panel.groups.map((each) => {
                const count = countIn(draft, each)
                const active = each.key === group.key
                return (
                  <button
                    key={each.key}
                    type="button"
                    aria-current={active || undefined}
                    onClick={() => choose(each.key)}
                    className={cn(
                      'flex min-h-12 w-full items-center gap-2 border-l-4 py-2 pl-3 pr-2 text-left text-sm leading-5 transition',
                      active
                        ? 'border-brand-600 bg-white font-semibold text-brand-700'
                        : 'border-transparent text-slate-700 hover:bg-slate-200/60',
                    )}
                  >
                    <span className="min-w-0 flex-1 break-words">{each.title}</span>
                    {count > 0 && (
                      <span className="flex h-5 min-w-5 flex-shrink-0 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-semibold text-white">
                        <span className="sr-only">Chosen: </span>
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
            <div
              ref={optionsRef}
              aria-busy={updating}
              className={cn('min-w-0 flex-1 overflow-y-auto p-3 transition-opacity', updating && 'opacity-70')}
            >
              <h3 className="sr-only">{group.title}</h3>
              {group.type === 'range' ? (
                <Ranges
                  group={group}
                  filters={draft}
                  onChange={(key, range) => setDraft((current) => withFilter(current, key, range))}
                />
              ) : (
                <Options
                  key={group.key}
                  group={group}
                  chosen={chosenIn(draft, group.key)}
                  onChange={(values) => setDraft((current) => withFilter(current, group.key, values))}
                />
              )}
            </div>
          </div>
        )}

        <footer className="border-t border-slate-200 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          {failed && panel && (
            <p role="alert" className="mb-2 text-center text-sm text-brand-700">
              The numbers could not be updated. Check your internet connection.
            </p>
          )}
          <Button size="lg" fullWidth disabled={!panel} onClick={() => onApply(draft)}>
            <span aria-live="polite">
              {!panel || updating || failed
                ? 'Show matches'
                : panel.total === 0
                  ? 'No matches with these filters'
                  : `Show ${panel.total} ${panel.total === 1 ? 'match' : 'matches'}`}
            </span>
          </Button>
        </footer>
      </div>
    </dialog>
  )
}
