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
  /** The member shows photos only to people they are interested in */
  photosHidden: boolean
  /** Identity verified by KYC */
  verified: boolean
  goldBadge: boolean
  /** Has a running plan */
  paid: boolean
  shortlisted: boolean
  ignored: boolean
  /** Set when the signed-in member has sent this member an interest */
  sentInterest?: 'new' | 'accept' | 'reject' | null
  /** Set when this member has sent the signed-in member an interest */
  receivedInterest?: 'new' | 'accept' | 'reject' | null
  /** The interest that was sent is a Super Interest */
  superSent: boolean
  /** This member sent a Super Interest that waits for an answer */
  superReceived: boolean
  spotlight: boolean
  /** Fits everything in the signed-in member's partner preference */
  compatible: boolean
  /** The signed-in member has asked to see a photo */
  photoRequested: boolean
  lastActiveAt?: string
  joinedAt?: string
}
