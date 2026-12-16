import { useState, type FormEvent } from 'react'
import { AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline'
import { Link, useNavigate } from '@/lib/router'
import { Button } from '../components/common/Button'
import { SectionCard } from '../components/member/DetailCard'
import { PageHeader } from '../components/member/PageHeader'
import { useApiClient } from '../hooks/useApiClient'

type SearchByProfileResponse = { status: string; message?: string; filteredProfile?: { clientID?: string } }

/** Opens one profile by its ID. Everything else is found with the filters on the Matches page. */
export const SearchPage = () => {
  const navigate = useNavigate()
  const api = useApiClient()
  const [number, setNumber] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)

  const search = async (event: FormEvent) => {
    event.preventDefault()
    if (!number) {
      setError('Enter the number from the profile ID.')
      return
    }
    setError(null)
    setSearching(true)
    try {
      const response = await api.get<SearchByProfileResponse>(`auth/searchByProfileID/${number}`)
      const id = response.filteredProfile?.clientID
      if (response.status !== 'success' || !id) throw new Error(response.message || 'No profile has this ID. Please check the number.')
      navigate(`/profile/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The search did not work. Please try again.')
      setSearching(false)
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Search" subtitle="Open a profile by its ID, or use filters." />

      <SectionCard title="Search by profile ID" subtitle="You can find the ID below the name on every profile.">
        <form onSubmit={search} className="flex flex-wrap items-start gap-3">
          <div className="min-w-[200px] flex-1">
            <label className="flex overflow-hidden rounded-lg border border-slate-300 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-200">
              <span className="bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-600">ABH-</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-label="Number in the profile ID"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'profile-id-error' : undefined}
                className="min-w-0 flex-1 border-0 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
                placeholder="123456"
                value={number}
                onChange={(event) => setNumber(event.target.value.replace(/\D/g, '').slice(0, 9))}
              />
            </label>
            {error && (
              <p id="profile-id-error" role="alert" className="mt-1.5 text-sm text-brand-700">
                {error}
              </p>
            )}
          </div>
          <Button type="submit" size="lg" className="max-sm:w-full" disabled={searching}>
            {searching ? 'Searching…' : 'Open profile'}
          </Button>
        </form>
      </SectionCard>

      <SectionCard
        title="Search with filters"
        subtitle="Choose age, height, religion, caste, city, education, income and more. You see how many matches each choice has."
      >
        <Link
          to="/matches?refine=1"
          className="inline-flex items-center gap-2 rounded-full border border-brand-600 px-6 py-3 text-base font-semibold text-brand-700 transition hover:bg-brand-50 max-sm:flex max-sm:justify-center"
        >
          <AdjustmentsHorizontalIcon className="h-5 w-5" aria-hidden="true" />
          Open filters
        </Link>
      </SectionCard>
    </div>
  )
}
