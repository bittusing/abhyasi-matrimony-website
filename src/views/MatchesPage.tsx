import { useEffect, useMemo, useRef, useState } from 'react'
import { AdjustmentsHorizontalIcon, CheckIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import { Link, NavLink, useSearchParams } from '@/lib/router'
import { cn } from '@/lib/cn'
import { readOpenList } from '@/lib/openList'
import { Button } from '../components/common/Button'
import { BannerSlider } from '../components/member/BannerSlider'
import { EmptyState, MatchList } from '../components/member/MatchList'
import { RefineMatches } from '../components/member/RefineMatches'
import { useMember } from '../context/MemberContext'
import { countFilters, useMatchFilters, withFilter } from '../hooks/useMatchFilters'
import { useProfiles } from '../hooks/useProfiles'
import type { MatchListName } from '../types/filters'

const tabs = [
  { label: 'All matches', to: '/matches' },
  { label: 'Daily picks', to: '/matches/daily' },
  { label: 'Just joined', to: '/matches/new' },
  { label: 'Top profiles', to: '/matches/top' },
]

// Aadhaar/PAN verification is switched off for now. To bring it back, restore this card, its imports
// (ShieldCheckIcon, KYCModal) and its place in `between` below.
// /** Only members in India can verify with Aadhaar. */
// const VerifyCard = () => {
//   const { member, refreshMember } = useMember()
//   const [open, setOpen] = useState(false)
//   if (member.countryCode !== '+91' || member.kycStatus === 'verified') return null
//
//   return (
//     <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
//       <ShieldCheckIcon className="h-9 w-9 flex-shrink-0 text-emerald-600" aria-hidden="true" />
//       <div className="min-w-[180px] flex-1">
//         <p className="font-semibold text-slate-900">Verify your identity</p>
//         <p className="text-sm text-slate-600">Verify with Aadhaar to get a Verified badge on your profile.</p>
//       </div>
//       <Button onClick={() => setOpen(true)}>Verify now</Button>
//       <KYCModal
//         open={open}
//         onClose={() => setOpen(false)}
//         onSuccess={() => {
//           setOpen(false)
//           void refreshMember()
//         }}
//       />
//     </div>
//   )
// }

const MatchesView = ({ list: name, banner }: { list: MatchListName; banner?: boolean }) => {
  // Coming back from a profile shows the same search again.
  const [query, setQuery] = useState(() => {
    const left = readOpenList()
    return left?.viewed && left.source.matches?.list === name ? left.source.matches.q : ''
  })
  const [searched, setSearched] = useState(query)
  const { filters, setFilters } = useMatchFilters()
  const [params, setParams] = useSearchParams()
  // The search page opens the filters with ?refine=1
  const refineAsked = params.get('refine') === '1'
  const [refining, setRefining] = useState(refineAsked)
  const matches = useMemo(() => ({ list: name, q: searched, filters }), [name, searched, filters])
  const { loadMore, refetch, chips, total, ...list } = useProfiles('', { matches, remember: true })

  useEffect(() => {
    if (refineAsked) setParams({}, { replace: true })
  }, [refineAsked, setParams])

  // On small phones the last tab starts outside the screen.
  const tabsRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const bar = tabsRef.current
    const tab = bar?.querySelector<HTMLElement>(`a[href="${window.location.pathname}"]`)
    if (bar && tab) bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2
  }, [])

  // Search once the member pauses typing.
  useEffect(() => {
    const timer = window.setTimeout(() => setSearched(query.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [query])

  const filterCount = countFilters(filters)
  const isFiltering = searched !== '' || filterCount > 0
  const smart = Array.isArray(filters.smart) ? filters.smart : []
  const toggle = (value: string) =>
    setFilters(withFilter(filters, 'smart', smart.includes(value) ? smart.filter((each) => each !== value) : [...smart, value]))

  const between = [
    // Aadhaar/PAN verification is switched off for now.
    // { after: 2, content: <VerifyCard /> },
    ...(banner && !isFiltering ? [{ after: 5, content: <BannerSlider /> }] : []),
  ]

  return (
    <>
      <h1 className="sr-only">Matches</h1>
      <nav ref={tabsRef} aria-label="Match lists" className="scrollbar-hide relative -mx-3 flex gap-6 overflow-x-auto border-b border-slate-200 px-4 sm:mx-0 sm:px-1">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end
            className={({ isActive }) =>
              cn(
                'whitespace-nowrap border-b-2 pb-2.5 text-[15px]',
                isActive
                  ? 'border-brand-600 font-semibold text-brand-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900',
              )
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      {/* Stays below the header while the cards scroll */}
      <div className="sticky top-16 z-20 -mx-1 bg-slate-100 px-1 py-3">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3 sm:px-4">
          <label className="relative block">
            <span className="sr-only">Search these matches</span>
            <MagnifyingGlassIcon
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, city, work or education"
              className="h-11 w-full rounded-full border border-slate-300 bg-white pl-12 pr-5 text-[15px] text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </label>
          <div className={cn('scrollbar-hide -mx-3 mt-3 flex gap-2 overflow-x-auto px-3 sm:-mx-4 sm:px-4', list.upgradeMessage && 'hidden')}>
            <button
              type="button"
              onClick={() => setRefining(true)}
              className={cn(
                'flex flex-shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
                filterCount > 0
                  ? 'border-brand-600 bg-brand-600 text-white hover:bg-brand-700'
                  : 'border-slate-300 bg-white text-slate-900 hover:border-slate-400',
              )}
            >
              <AdjustmentsHorizontalIcon className="h-4 w-4" aria-hidden="true" />
              Filters
              {filterCount > 0 && <span>({filterCount})</span>}
            </button>
            <span className="my-1 w-px flex-shrink-0 bg-slate-200" aria-hidden="true" />
            {chips.length === 0 &&
              list.loading &&
              [28, 24, 28, 20].map((width, index) => (
                <span
                  key={index}
                  style={{ width: `${width * 4}px` }}
                  className="h-[34px] flex-shrink-0 animate-pulse rounded-full bg-slate-100 motion-reduce:animate-none"
                />
              ))}
            {chips.map(({ value, label }) => {
              const active = smart.includes(value)
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(value)}
                  className={cn(
                    'flex flex-shrink-0 items-center gap-1 rounded-full border px-3.5 py-1.5 text-sm transition',
                    active
                      ? 'border-brand-600 bg-brand-50 font-semibold text-brand-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400',
                  )}
                >
                  {active && <CheckIcon className="h-4 w-4" aria-hidden="true" />}
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {isFiltering && !list.loading && !list.error && !list.upgradeMessage && total > 0 && (
        <p className="mb-3 flex items-center justify-between gap-3 px-1 text-sm text-slate-600">
          {total} {total === 1 ? 'match' : 'matches'} found
          {filterCount > 0 && (
            <button type="button" onClick={() => setFilters({})} className="py-1 font-semibold text-brand-700 hover:text-brand-600">
              Clear filters
            </button>
          )}
        </p>
      )}

      <MatchList
        {...list}
        onRetry={() => void refetch()}
        onLoadMore={loadMore}
        actions={['interest', 'shortlist', 'ignore', 'chat']}
        between={between}
        empty={
          isFiltering ? (
            <EmptyState
              title="No matches with these filters"
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery('')
                    setFilters({})
                  }}
                >
                  Clear filters
                </Button>
              }
            >
              Try removing one of them.
            </EmptyState>
          ) : (
            <EmptyState
              title="No new matches right now"
              action={
                <Link to="/partner-preference" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
                  Edit partner preference
                </Link>
              }
            >
              A wider partner preference brings more profiles here.
            </EmptyState>
          )
        }
      />

      {refining && (
        <RefineMatches
          list={name}
          query={searched}
          filters={filters}
          onClose={() => setRefining(false)}
          onApply={(next) => {
            setFilters(next)
            setRefining(false)
            window.scrollTo({ top: 0 })
          }}
        />
      )}
    </>
  )
}

export const AllMatchesPage = () => <MatchesView list="all" banner />
export const DailyPicksPage = () => <MatchesView list="daily" />
export const JustJoinedPage = () => <MatchesView list="new" />
export const TopProfilesPage = () => <MatchesView list="top" />
