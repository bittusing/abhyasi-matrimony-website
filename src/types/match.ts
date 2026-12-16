/** A member as shown in lists: short name and readable labels only. */
export type MatchProfile = {
  id: string
  /** Public profile ID, e.g. "ABH-100016" */
  code: string
  /** "A Sharma", or the profile ID when no short name can be made */
  name: string
  age?: number
  height?: string
  caste?: string
  city?: string
  income?: string
  occupation?: string
  qualification?: string
  maritalStatus?: string
  managedBy?: string
  gender?: string
  photo: string | null
  photoCount: number
  /** Identity verified by KYC */
  verified: boolean
  goldBadge: boolean
  /** Has a running plan */
  paid: boolean
  shortlisted: boolean
  ignored: boolean
  /** Set when the signed-in member has sent this member an interest */
  sentInterest?: 'new' | 'accept' | 'reject' | null
  lastActiveAt?: string
  joinedAt?: string
}
