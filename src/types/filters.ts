export type MatchListName = 'all' | 'daily' | 'new' | 'top'

export type FilterRange = { min?: number; max?: number }

/** What a member chose in "Refine matches": option values, or a range for age, height and income. */
export type MatchFilters = Record<string, string[] | FilterRange>

export type FilterOption = { value: string; label: string; count: number; group?: string }

export type FilterGroup =
  | { key: string; title: string; type: 'options'; any: string; options: FilterOption[] }
  | {
      key: string
      title: string
      type: 'range'
      fields: Array<{ key: string; title: string; options: Array<{ value: number; label: string }> }>
    }

export type FilterChip = { value: string; label: string }
