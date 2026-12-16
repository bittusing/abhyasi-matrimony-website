import { useCallback, useState } from 'react'
import type { FilterRange, MatchFilters } from '../types/filters'

const STORAGE_KEY = 'abhyasi-match-filters'

const read = (): MatchFilters => {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? '{}') as MatchFilters
    return saved && typeof saved === 'object' ? saved : {}
  } catch {
    return {}
  }
}

export const isRange = (value: string[] | FilterRange | undefined): value is FilterRange =>
  value !== undefined && !Array.isArray(value)

/** The same filters with one changed. A filter without a choice is left out. */
export const withFilter = (filters: MatchFilters, key: string, value: string[] | FilterRange): MatchFilters => {
  const { [key]: _previous, ...others } = filters
  const empty = isRange(value) ? !value.min && !value.max : value.length === 0
  return empty ? others : { ...others, [key]: value }
}

/** How many choices are made. A range counts as one. */
export const countFilters = (filters: MatchFilters) =>
  Object.values(filters).reduce((sum, value) => sum + (Array.isArray(value) ? value.length : 1), 0)

/** The chosen filters. They stay while the member moves between lists and profiles, until the browser tab is closed. */
export const useMatchFilters = () => {
  const [filters, setState] = useState(read)
  const setFilters = useCallback((next: MatchFilters) => {
    setState(next)
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Storage is blocked: the filters then last until the page is left
    }
  }, [])
  return { filters, setFilters }
}
