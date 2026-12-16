import { useMemo } from 'react'
import { Link, useLocation } from '@/lib/router'
import { EmptyState, MatchList } from '../components/member/MatchList'
import { PageHeader } from '../components/member/PageHeader'
import { useProfiles } from '../hooks/useProfiles'
import type { ProfileSearchPayload } from '../types/api'

const STORAGE_KEY = 'abhyasi-search-filters'

const changeFilters = (
  <Link to="/search" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
    Change filters
  </Link>
)

const Results = ({ filters }: { filters: ProfileSearchPayload }) => {
  const { loadMore, refetch, total, ...list } = useProfiles('dashboard/searchProfile', { search: filters })
  return (
    <>
      <PageHeader
        title="Search results"
        subtitle={
          !list.loading && total > 0 ? (
            <>
              {total} {total === 1 ? 'profile' : 'profiles'} found. {changeFilters}
            </>
          ) : undefined
        }
        backTo="/search"
        backLabel="Back to search"
      />
      <MatchList
        {...list}
        onRetry={() => void refetch()}
        onLoadMore={loadMore}
        actions={['interest', 'shortlist', 'ignore', 'chat']}
        empty={
          <EmptyState title="No profiles match these filters" action={changeFilters}>
            Try a wider age or height range, or fewer filters.
          </EmptyState>
        }
      />
    </>
  )
}

export const SearchResultsPage = () => {
  const { state } = useLocation()

  // Kept for this tab, so that returning from a profile shows the same results.
  const filters = useMemo<ProfileSearchPayload | null>(() => {
    const passed = (state as { filters?: ProfileSearchPayload } | null)?.filters
    if (passed) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(passed))
      return passed
    }
    const saved = sessionStorage.getItem(STORAGE_KEY)
    return saved ? (JSON.parse(saved) as ProfileSearchPayload) : null
  }, [state])

  if (filters) return <Results filters={filters} />

  return (
    <>
      <PageHeader title="Search results" backTo="/search" backLabel="Back to search" />
      <EmptyState title="Start a new search" action={changeFilters}>
        Choose your filters to see matching profiles.
      </EmptyState>
    </>
  )
}
