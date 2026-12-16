import { useEffect, useState } from 'react'
import { AdjustmentsHorizontalIcon, MagnifyingGlassIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'
import { Link, NavLink } from '@/lib/router'
import { cn } from '@/lib/cn'
import { Button } from '../components/common/Button'
import { KYCModal } from '../components/forms/KYCModal'
import { BannerSlider } from '../components/member/BannerSlider'
import { EmptyState, MatchList } from '../components/member/MatchList'
import { useMember } from '../context/MemberContext'
import { useProfiles } from '../hooks/useProfiles'

const tabs = [
  { label: 'All matches', to: '/matches' },
  { label: 'Daily picks', to: '/matches/daily' },
  { label: 'Just joined', to: '/matches/new' },
]

/** Applied by the server, so that they cover every match and not only the loaded ones. */
const quickFilters = [
  { label: 'Active today', key: 'active' },
  { label: 'Verified', key: 'verified' },
  { label: 'New members', key: 'new' },
  { label: 'Paid members', key: 'paid' },
  { label: 'Self-managed', key: 'self' },
  { label: 'Shortlisted', key: 'shortlisted' },
]

/** Only members in India can verify with Aadhaar. */
const VerifyCard = () => {
  const { member, refreshMember } = useMember()
  const [open, setOpen] = useState(false)
  if (member.countryCode !== '+91' || member.kycStatus === 'verified') return null

  return (
    <div className="mb-4 flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
      <ShieldCheckIcon className="h-9 w-9 flex-shrink-0 text-emerald-600" aria-hidden="true" />
      <div className="min-w-[180px] flex-1">
        <p className="font-semibold text-slate-900">Verify your identity</p>
        <p className="text-sm text-slate-600">Verify with Aadhaar to get a Verified badge on your profile.</p>
      </div>
      <Button onClick={() => setOpen(true)}>Verify now</Button>
      <KYCModal
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={() => {
          setOpen(false)
          void refreshMember()
        }}
      />
    </div>
  )
}

const MatchesView = ({ endpoint, banner }: { endpoint: string; banner?: boolean }) => {
  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')
  const [activeFilters, setActiveFilters] = useState<string[]>([])
  const { loadMore, refetch, ...list } = useProfiles(endpoint, { query: searched, filters: activeFilters })

  // Search once the member pauses typing.
  useEffect(() => {
    const timer = window.setTimeout(() => setSearched(query.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [query])

  const isFiltering = searched !== '' || activeFilters.length > 0
  const toggle = (key: string) =>
    setActiveFilters((current) =>
      current.includes(key) ? current.filter((each) => each !== key) : [...current, key],
    )

  return (
    <>
      <h1 className="sr-only">Matches</h1>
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
          className="h-12 w-full rounded-full border border-slate-200 bg-white pl-12 pr-5 text-[15px] text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
      </label>

      <nav aria-label="Match lists" className="mt-4 flex gap-6 border-b border-slate-200 px-1">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end
            className={({ isActive }) =>
              cn(
                '-mb-px whitespace-nowrap border-b-2 pb-2.5 text-[15px]',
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

      <div className="scrollbar-hide -mx-3 my-4 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:px-0">
        <Link
          to="/search"
          className="flex flex-shrink-0 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition hover:border-slate-400"
        >
          <AdjustmentsHorizontalIcon className="h-4 w-4" aria-hidden="true" />
          Filters
        </Link>
        {quickFilters.map(({ label, key }) => {
          const active = activeFilters.includes(key)
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(key)}
              className={cn(
                'flex-shrink-0 rounded-full border px-4 py-2 text-sm transition',
                active
                  ? 'border-brand-600 bg-brand-50 font-semibold text-brand-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400',
              )}
            >
              {label}
            </button>
          )
        })}
      </div>

      <VerifyCard />
      {banner && !isFiltering && <BannerSlider />}

      <MatchList
        {...list}
        onRetry={() => void refetch()}
        onLoadMore={loadMore}
        actions={['interest', 'shortlist', 'ignore', 'chat']}
        empty={
          isFiltering ? (
            <EmptyState
              title="No matches with these filters"
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery('')
                    setActiveFilters([])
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
    </>
  )
}

export const AllMatchesPage = () => <MatchesView endpoint="dashboard/getAllProfiles" banner />
export const DailyPicksPage = () => <MatchesView endpoint="interest/getDailyRecommendations" />
export const JustJoinedPage = () => <MatchesView endpoint="dashboard/getjustJoined" />
