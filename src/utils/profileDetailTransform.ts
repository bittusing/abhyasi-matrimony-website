import { photoUrl } from '@/lib/backendUrl'
import type { ProfileDetailData } from '../types/profileView'
import type { ProfileViewData } from '../types/profile'
import { formatProfileCode } from './profileTransform'

// Build profile picture metadata for carousel display
const buildProfilePictures = (
  profilePics: ProfileDetailData['miscellaneous']['profilePic'],
  clientID: string,
) => {
  if (!profilePics || profilePics.length === 0 || !clientID) return []
  return profilePics.map((pic) => ({
    id: pic.id,
    url: photoUrl(clientID, pic.id, 960),
    primary: Boolean(pic.primary),
  }))
}

// Format location from city, state, country
const formatLocation = (city?: string, state?: string, country?: string): string => {
  const parts = [city, state, country].filter(Boolean)
  return parts.length > 0 ? parts.join(', ') : 'N/A'
}

// Calculate age from date of birth (format: DD/MM/YYYY)
const calculateAge = (dob: string): number => {
  if (!dob) return 0
  try {
    // Parse DD/MM/YYYY format
    const [day, month, year] = dob.split('/').map(Number)
    const birthDate = new Date(year, month - 1, day)
    const today = new Date()
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  } catch {
    return 0
  }
}

/** "08:30" (or a full ISO date in older profiles) as "8:30 AM". */
const formatTimeOfBirth = (time?: string): string => {
  const match = time?.match(/(\d{1,2}):(\d{2})/)
  if (!match) return time ?? ''
  const hours = Number(match[1])
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? 'AM' : 'PM'}`
}

// Convert string or array to array
const toArray = (value: string | string[] | undefined): string[] | undefined => {
  if (!value) return undefined
  if (Array.isArray(value)) return value
  // If it's a comma-separated string, split it
  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim()).filter(Boolean)
  }
  return undefined
}

// Format Y/N to Yes/No
const formatYesNo = (value?: string): string => {
  if (!value) return ''
  const normalized = value.trim().toUpperCase()
  if (normalized === 'Y' || normalized === 'YES') return 'Yes'
  if (normalized === 'N' || normalized === 'NO') return 'No'
  return value
}

// Transform new API data to display format (no lookup needed)
export const transformProfileDetailV1 = (data: ProfileDetailData): ProfileViewData => {
  const clientID = data.miscellaneous.clientID
  const allProfilePics = buildProfilePictures(data.miscellaneous.profilePic || [], clientID)
  const primaryPic = allProfilePics.find((pic) => pic.primary) || allProfilePics[0]

  const age = data.critical.dob ? calculateAge(data.critical.dob) : 0
  const profileId = formatProfileCode(data.miscellaneous.heartsId)
  
  // Location is already formatted in the API response
  const location = formatLocation(
    data.miscellaneous.city,
    data.miscellaneous.state,
    data.miscellaneous.country
  )

  // Format family income - convert number to string if needed
  const familyIncome = data.family?.familyIncome
    ? typeof data.family.familyIncome === 'number'
      ? `Rs. ${data.family.familyIncome} Lakh`
      : data.family.familyIncome
    : undefined

  return {
    id: clientID,
    profileId,
    name: data.contact?.name || data.miscellaneous.displayName || profileId,
    age,
    height: data.basic.height || 'N/A',
    location,
    avatar: primaryPic?.url || null,
    verified: Boolean(data.miscellaneous.isVerified),
    goldBadge: Boolean(data.miscellaneous.goldBadge),
    spotlight: Boolean(data.miscellaneous.isSpotlight),
    photosHidden: Boolean(data.miscellaneous.photosHidden),
    photoRequested: Boolean(data.miscellaneous.photoRequested),
    superSent: Boolean(data.miscellaneous.isSuperSent),
    superReceived: Boolean(data.miscellaneous.isSuperReceived),
    contactSharedWithMe: Boolean(data.miscellaneous.contactSharedWithMe),
    contactSharedByMe: Boolean(data.miscellaneous.contactSharedByMe),
    isShortlisted: Boolean(data.miscellaneous.isShortlisted),
    isIgnored: Boolean(data.miscellaneous.isIgnored),
    sentInterest: data.miscellaneous.sentInterest ?? null,
    receivedInterest: data.miscellaneous.receivedInterest ?? null,
    lastActiveAt: data.miscellaneous.lastActiveAt,
    gender: data.miscellaneous.gender,

    // Basic details
    dateOfBirth: data.critical.dob || '',
    maritalStatus: data.critical.maritalStatus || '',
    caste: data.basic.cast || '',
    motherTongue: data.basic.motherTongue || data.miscellaneous.motherTongue || '',
    religion: data.basic.religion || data.miscellaneous.religion || '',
    aboutMe: data.about.description || '',
    profileManagedBy: data.about.managedBy || '',
    bodyType: data.about.bodyType || '',
    thalassemia: data.about.thalassemia || '',
    hivPositive: data.about.hivPositive === 'N' || data.about.hivPositive === 'No' ? 'No' : data.about.hivPositive || 'N/A',
    disability: data.about.disability || '',

    // Education & career
    school: data.education?.school || '',
    qualification: data.education?.qualification || '',
    otherUGDegree: data.education?.otherUGDegree || '',
    aboutEducation: data.education?.aboutEducation || '',
    aboutCareer: data.career?.aboutMyCareer || '',
    employedIn: data.career?.employed_in || '',
    occupation: data.career?.occupation || '',
    organisationName: data.career?.organisationName || '',
    interestedInSettlingAbroad: formatYesNo(data.career?.interestedInSettlingAbroad),
    income: data.career?.income || 'Not specified',

    // Family details
    familyDetails: data.family ? {
      familyStatus: data.family.familyStatus || '',
      familyType: data.family.familyType || '',
      familyValues: data.family.familyValues || '',
      familyIncome,
      fatherOccupation: data.family.fatherOccupation || '',
      motherOccupation: data.family.motherOccupation || '',
      brothers: data.family.brothers ? Number(data.family.brothers) : undefined,
      marriedBrothers: data.family.marriedBrothers ? Number(data.family.marriedBrothers) : undefined,
      sisters: data.family.sisters ? Number(data.family.sisters) : undefined,
      marriedSisters: data.family.marriedSisters ? Number(data.family.marriedSisters) : undefined,
      aboutMyFamily: data.family.aboutMyFamily || '',
      familyBasedOutOf: data.family.familyBasedOutOf || '',
      gothra: data.family.gothra || '',
      livingWithParents: formatYesNo(data.family.livingWithParents),
    } : undefined,

    // Kundali details
    kundaliDetails: data.kundali ? {
      rashi: data.kundali.rashi || '',
      nakshatra: data.kundali.nakshatra || '',
      timeOfBirth: formatTimeOfBirth(data.kundali.tob),
      manglik: data.kundali.manglik || '',
      horoscope: data.kundali.horoscope || '',
      city: data.kundali.city || '',
      state: data.kundali.state || '',
      country: data.kundali.country || '',
    } : undefined,

    // Lifestyle data
    lifestyleData: data.lifeStyleData ? {
      dietaryHabits: data.lifeStyleData.dietaryHabits || '',
      drinkingHabits: data.lifeStyleData.drinkingHabits || '',
      smokingHabits: data.lifeStyleData.smokingHabits || '',
      languages: toArray(data.lifeStyleData.languages),
      hobbies: toArray(data.lifeStyleData.hobbies),
      interest: toArray(data.lifeStyleData.interest),
      sports: toArray(data.lifeStyleData.sports),
      cuisine: toArray(data.lifeStyleData.cuisine),
      movies: data.lifeStyleData.movies || '',
      books: toArray(data.lifeStyleData.books),
      dress: toArray(data.lifeStyleData.dress),
      favRead: data.lifeStyleData.favRead || '',
      favTVShow: data.lifeStyleData.favTVShow || '',
      vacayDestination: data.lifeStyleData.vacayDestination || '',
      openToPets: formatYesNo(data.lifeStyleData.openToPets),
      ownAHouse: formatYesNo(data.lifeStyleData.ownAHouse),
      ownACar: formatYesNo(data.lifeStyleData.ownACar),
      favMusic: toArray(data.lifeStyleData.favMusic),
      foodICook: formatYesNo(data.lifeStyleData.foodICook),
    } : undefined,

    // Match details
    matchDetails: {
      matchPercentage: data.matchPercentage,
      matchData: data.matchData || [],
    },

    inCommon: data.inCommon ?? [],
    lookingFor: data.lookingFor ?? [],

    allProfilePics,
    isUnlocked: data.miscellaneous.isUnlocked,
    isBlocked: Boolean(data.miscellaneous.isBlocked),
    contactDetails: data.miscellaneous.isUnlocked && data.contact
      ? {
          phoneNumber: data.contact.phoneNumber || '',
          email: data.contact.email || '',
          name: data.contact.name || '',
          alternateEmail: data.contact.alternateEmail || '',
          altMobileNumber: data.contact.altMobileNumber || '',
          landline: data.contact.landline || '',
        }
      : undefined,
  }
}

