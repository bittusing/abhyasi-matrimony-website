import type { FilterChip, MatchFilters, MatchListName } from '../types/filters'
import type { MatchProfile } from '../types/match'

/** Where the members of a list come from. */
export type ListSource = {
  endpoint: string
  pageSize: number
  matches?: { list: MatchListName; q: string; filters: MatchFilters }
}

/** What the member did with a card since the list was loaded. */
export type CardChange = {
  hidden?: boolean
  interestSent?: boolean
  superSent?: boolean
  accepted?: boolean
  shortlisted?: boolean
  photoRequested?: boolean
}

/**
 * The list that was opened last. A profile opened from it can slide to the next one,
 * and going back shows the list where the member left it.
 */
export type OpenList = {
  source: ListSource
  profiles: MatchProfile[]
  total: number
  chips: FilterChip[]
  hasMore: boolean
  changes: Record<string, CardChange>
  /** The profile that was looked at last, until the list is shown again */
  viewed?: string
  /** Something changed on a profile that decides who is in this list */
  outdated?: boolean
}

type Stored = OpenList & { owner: string | null; savedAt: number }

const STORAGE_KEY = 'abhyasi-open-list'
const KEEP_FOR = 30 * 60 * 1000
const owner = () => window.localStorage.getItem('abhyasi-user-id')

let current: Stored | null | undefined

const load = (): Stored | null => {
  try {
    return JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? 'null') as Stored | null
  } catch {
    return null
  }
}

/** Nothing once it is too old, or when somebody else has signed in since. */
export const readOpenList = (): OpenList | null => {
  if (current === undefined) current = load()
  return current && current.owner === owner() && Date.now() - current.savedAt < KEEP_FOR ? current : null
}

export const saveOpenList = (list: OpenList) => {
  current = { ...list, owner: owner(), savedAt: Date.now() }
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  } catch {
    // Storage is full or blocked: the list then lasts until the page is reloaded
  }
}

export const updateOpenList = (patch: Partial<OpenList>) => {
  const list = readOpenList()
  if (list) saveOpenList({ ...list, ...patch })
}

/** Keeps the list in step with something done on the profile page. */
export const noteChange = (id: string, change: CardChange) => {
  const list = readOpenList()
  if (!list?.profiles.some((profile) => profile.id === id)) return
  updateOpenList({
    changes: { ...list.changes, [id]: { ...list.changes[id], ...change } },
    // Matches only need a new look. Who is under "Received" or "Shortlisted" may be different now.
    outdated: list.outdated || !list.source.matches,
  })
}

/** Takes over what the profile page has just loaded, e.g. an interest that arrived in the meantime. */
export const refreshCard = (id: string, card: Pick<MatchProfile, 'sentInterest' | 'receivedInterest' | 'shortlisted' | 'superSent'>) => {
  const list = readOpenList()
  if (!list) return
  const { accepted: _accepted, interestSent: _interest, superSent: _super, shortlisted: _shortlisted, ...change } = list.changes[id] ?? {}
  updateOpenList({
    profiles: list.profiles.map((profile) => (profile.id === id ? { ...profile, ...card } : profile)),
    changes: { ...list.changes, [id]: change },
  })
}

const isSame = (a: ListSource, b: ListSource) => JSON.stringify(a) === JSON.stringify(b)

/** The list as the member left it, when they come back to it from a profile. */
export const findOpenList = (source: ListSource): OpenList | null => {
  const list = readOpenList()
  return list?.viewed && !list.outdated && isSame(list.source, source) ? list : null
}
