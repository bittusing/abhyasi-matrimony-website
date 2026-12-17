import type { FilterChip } from './filters'
import type { MatchProfile } from './match'
// API Response types
export type ApiProfileResponse = {
  code: string
  status: string
  message: string
  filteredProfiles?: ApiProfile[]
  shortlistedProfilesData?: ApiProfile[]
  ignoreListData?: ApiProfile[]
  notificationCount?: number
  /** All profiles in the list, not only those on this page */
  total?: number
  hasMore?: boolean
  /** Quick filters, sent with the first page of matches */
  chips?: FilterChip[]
}

export type ApiProfile = {
  clientID?: string
  city?: string
  country?: string
  dob?: string
  height?: number // in inches
  state?: string
  income?: number // income level code
  cast?: string
  heartsId?: number
  gender?: string
  profilePic?: Array<{
    s3Link: string
    id: string
    primary: boolean
    _id: string
  }>
  isMembershipActive?: boolean
  isVerified?: boolean
  goldBadge?: boolean
  isShortlisted?: boolean
  isIgnored?: boolean
  sentInterest?: 'new' | 'accept' | 'reject' | null
  isSuperSent?: boolean
  isSuperReceived?: boolean
  isSpotlight?: boolean
  /** The member has photos, but not for everybody */
  photosHidden?: boolean
  isPaid?: boolean
  displayName?: string | null
  lastActiveAt?: string
  joinedAt?: string
  isCompatible?: boolean
  receivedInterest?: MatchProfile['receivedInterest']
  photoRequested?: boolean
  labels?: {
    caste?: string
    city?: string
    state?: string
    income?: string
    occupation?: string
    qualification?: string
    maritalStatus?: string
    managedBy?: string
  }
}

export type LookupOption<TValue = string> = {
  label: string
  value: TValue
} & Record<string, unknown>

export type LookupDictionary = Record<string, LookupOption[]>

export type LookupResponse = {
  code: string
  status: string
  message: string
  lookupData: LookupDictionary[]
}
