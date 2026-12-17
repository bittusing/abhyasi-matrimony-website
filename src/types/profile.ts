import type { InterestStatus, PartnerWish } from './profileView'

// Extended profile data for profile view page
export type ProfileViewData = {
  id: string
  profileId: string // e.g., "ABH-100016"
  name: string
  age: number
  height: string
  location: string
  avatar?: string | null
  verified?: boolean
  goldBadge?: boolean
  spotlight?: boolean
  /** The member shows photos only to people they are interested in */
  photosHidden?: boolean
  /** The viewer has asked to see a photo */
  photoRequested?: boolean
  superSent?: boolean
  superReceived?: boolean
  /** This member shared their phone number with the viewer */
  contactSharedWithMe?: boolean
  /** The viewer shared their own phone number with this member */
  contactSharedByMe?: boolean
  gender?: string

  // Basic Details
  dateOfBirth?: string
  maritalStatus?: string
  caste?: string
  motherTongue?: string
  religion?: string
  aboutMe?: string
  profileManagedBy?: string
  bodyType?: string
  thalassemia?: string
  hivPositive?: string
  disability?: string

  // Educational Details
  school?: string
  qualification?: string
  otherUGDegree?: string
  aboutEducation?: string

  // Career Details
  aboutCareer?: string
  employedIn?: string
  occupation?: string
  organisationName?: string
  interestedInSettlingAbroad?: string
  income?: string

  // Family Details
  familyDetails?: {
    familyStatus?: string
    familyType?: string
    familyValues?: string
    fatherOccupation?: string
    motherOccupation?: string
    brothers?: number
    sisters?: number
    marriedSisters?: number
    marriedBrothers?: number
    aboutMyFamily?: string
    familyIncome?: string
    familyBasedOutOf?: string
    gothra?: string
    livingWithParents?: string
  }

  // Kundali Details
  kundaliDetails?: {
    horoscope?: string
    manglik?: string
    rashi?: string
    nakshatra?: string
    timeOfBirth?: string
    city?: string
    state?: string
    country?: string
  }

  // Match Details
  matchDetails?: {
    matchPercentage?: string
    matchData?: Array<{
      label: string
      isMatched: boolean
      value: string
    }>
  }
  inCommon: string[]
  lookingFor: PartnerWish[]
  // Lifestyle Data
  lifestyleData?: {
    dietaryHabits?: string
    drinkingHabits?: string
    smokingHabits?: string
    languages?: string[]
    hobbies?: string[]
    interest?: string[]
    sports?: string[]
    cuisine?: string[]
    movies?: string
    books?: string[]
    dress?: string[]
    favRead?: string
    favTVShow?: string
    vacayDestination?: string
    openToPets?: string
    ownAHouse?: string
    ownACar?: string
    favMusic?: string[]
    foodICook?: string
  }
  // All profile pictures for carousel
  allProfilePics?: Array<{
    id: string
    url: string
    primary: boolean
  }>
  isShortlisted?: boolean
  isIgnored?: boolean
  /** Interest the viewer sent to this member, and the one received from them */
  sentInterest: InterestStatus | null
  receivedInterest: InterestStatus | null
  lastActiveAt?: string
  isUnlocked?: boolean
  /** Blocked by the viewer */
  isBlocked?: boolean
  contactDetails?: {
    phoneNumber?: string
    email?: string
    name?: string
    alternateEmail?: string
    altMobileNumber?: string
    landline?: string
  }
}