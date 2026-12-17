import { photoUrl } from '@/lib/backendUrl'
import type { ApiProfile } from '../types/api'
import type { MatchProfile } from '../types/match'

export const formatProfileCode = (heartsId?: number | string) => (heartsId ? `ABH-${heartsId}` : '')

const formatHeight = (inches: number) => `${Math.floor(inches / 12)}ft ${inches % 12}in`

const ageFrom = (dob: string) => {
  const birth = new Date(dob)
  const today = new Date()
  const hadBirthday =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate())
  return today.getFullYear() - birth.getFullYear() - (hadBirthday ? 0 : 1)
}

export const transformApiProfile = (profile: ApiProfile): MatchProfile => {
  const id = profile.clientID ?? ''
  const pictures = profile.profilePic ?? []
  const primary = pictures.find((picture) => picture.primary) ?? pictures[0]
  const { labels = {} } = profile

  return {
    id,
    code: formatProfileCode(profile.heartsId),
    name: profile.displayName || formatProfileCode(profile.heartsId),
    age: profile.dob ? ageFrom(profile.dob) : undefined,
    height: profile.height ? formatHeight(profile.height) : undefined,
    caste: labels.caste,
    city: labels.city ?? labels.state,
    income: labels.income,
    occupation: labels.occupation,
    qualification: labels.qualification,
    maritalStatus: labels.maritalStatus,
    managedBy: labels.managedBy,
    gender: profile.gender,
    photo: id && primary?.id ? photoUrl(id, primary.id, 480) : null,
    photoCount: pictures.length,
    photosHidden: Boolean(profile.photosHidden),
    verified: Boolean(profile.isVerified),
    goldBadge: Boolean(profile.goldBadge),
    paid: Boolean(profile.isPaid),
    shortlisted: Boolean(profile.isShortlisted),
    ignored: Boolean(profile.isIgnored),
    sentInterest: profile.sentInterest,
    receivedInterest: profile.receivedInterest,
    superSent: Boolean(profile.isSuperSent),
    superReceived: Boolean(profile.isSuperReceived),
    spotlight: Boolean(profile.isSpotlight),
    compatible: Boolean(profile.isCompatible),
    photoRequested: Boolean(profile.photoRequested),
    lastActiveAt: profile.lastActiveAt,
    joinedAt: profile.joinedAt,
  }
}

export const transformApiProfiles = (profiles: ApiProfile[]) => profiles.map(transformApiProfile)
