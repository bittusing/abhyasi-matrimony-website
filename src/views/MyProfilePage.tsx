import { useEffect, useState, type ChangeEvent } from 'react'
import { CameraIcon, EyeIcon, PencilIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { Link } from '@/lib/router'
import { photoUrl } from '@/lib/backendUrl'
import { Button } from '../components/common/Button'
import { Spinner } from '../components/common/Spinner'
import { ConfirmModal } from '../components/forms/ConfirmModal'
import { readValue, SectionCard, type DetailRow } from '../components/member/DetailCard'
import { EmptyState } from '../components/member/MatchList'
import { SpotlightCard } from '../components/member/SpotlightCard'
import { MemberPhoto } from '../components/member/MemberPhoto'
import { useMember } from '../context/MemberContext'
import { useCountryLookup } from '../hooks/useCountryLookup'
import { useLookup } from '../hooks/useLookup'
import { useApiClient } from '../hooks/useApiClient'
import { useMyProfileData, type MyProfileData, type PhotoPrivacy } from '../hooks/useMyProfileData'
import { formatProfileCode } from '../utils/profileTransform'
import { showToast } from '../utils/toast'

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3856/api').replace(/\/$/, '')

type Section = { title: string; subtitle: string; editPath?: string; rows: DetailRow[] }

const yesNo = (value?: string) => {
  const first = value?.trim().charAt(0).toLowerCase()
  return first === 'y' ? 'Yes' : first === 'n' ? 'No' : value
}

const formatHeight = (inches?: number) =>
  inches ? `${Math.floor(inches / 12)}'${inches % 12}" (${(inches * 0.0254).toFixed(2)} m)` : ''

const formatDate = (date?: string) =>
  date
    ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
        new Date(date),
      )
    : ''

const sectionsOf = (profile: MyProfileData, incomeLabel: string, birthPlace: string): Section[] => {
  const { basic, critical, about, education, career, family, contact, horoscope, lifeStyleData: lifestyle } = profile
  const labels = profile.enriched ?? {}
  return [
    {
      title: 'Basic details',
      subtitle: 'Where you live, your community and more',
      editPath: '/my-profile/basic',
      rows: [
        ['Full name', basic.name],
        ['Date of birth', formatDate(critical.dob)],
        ['Height', formatHeight(basic.height)],
        ['Marital status', labels.maritalStatusLabel],
        ['Lives in', [labels.cityLabel, labels.stateLabel, labels.countryLabel].filter(Boolean).join(', ')],
        ['Residential status', labels.residentialStatusLabel],
        ['Religion', labels.religionLabel],
        ['Caste', labels.castLabel],
        ['Mother tongue', labels.motherTongueLabel],
        ['Yearly income', incomeLabel],
      ],
    },
    {
      title: 'About me',
      subtitle: 'Describe yourself in a few words',
      editPath: '/my-profile/about',
      rows: [
        ['Introduction', about.description || about.aboutYourself],
        ['Profile managed by', labels.managedByLabel],
        ['Body type', labels.bodyTypeLabel],
        ['Disability', labels.disabilityLabel],
        ['Thalassemia', labels.thalassemiaLabel],
        ['HIV positive', yesNo(about.hivPositive)],
      ],
    },
    {
      title: 'Education',
      subtitle: 'Your schooling and degrees',
      editPath: '/my-profile/education',
      rows: [
        ['Highest qualification', labels.qualificationLabel],
        ['Other degree', education.otherUGDegree],
        ['School', education.school],
        ['About my education', education.aboutEducation],
      ],
    },
    {
      title: 'Career',
      subtitle: 'Where you work and what you do',
      editPath: '/my-profile/career',
      rows: [
        ['Occupation', labels.occupationLabel],
        ['Works in', labels.employedInLabel],
        ['Organisation', career.organisationName],
        ['Open to settling abroad', yesNo(career.interestedInSettlingAbroad)],
        ['About my career', career.aboutMyCareer],
      ],
    },
    {
      title: 'Family',
      subtitle: 'Your parents, brothers and sisters',
      editPath: '/my-profile/family',
      rows: [
        ['Family type', labels.familyTypeLabel],
        ['Family status', labels.familyStatusLabel],
        ['Family values', labels.familyValuesLabel],
        ['Family income', labels.familyIncomeLabel],
        ['Father', labels.fatherOccupationLabel],
        ['Mother', labels.motherOccupationLabel],
        ['Brothers', family.brothers],
        ['Married brothers', family.marriedBrothers],
        ['Sisters', family.sisters],
        ['Married sisters', family.marriedSisters],
        ['Gothra', family.gothra],
        ['Living with parents', yesNo(family.livingWithParents)],
        ['Family based in', labels.familyBasedOutOfLabel],
        ['About my family', family.aboutMyFamily || family.aboutFamily],
      ],
    },
    {
      title: 'Contact details',
      subtitle: 'Shown only to members who view your contact with a plan',
      editPath: '/my-profile/contact',
      rows: [
        ['Mobile number', contact.phoneNumber],
        ['Email', contact.email],
        ['Other mobile', contact.altMobileNumber || contact.alternateMobileNo],
        ['Other email', contact.alternateEmail || contact.alternateEmailId],
        ['Landline', contact.landline],
      ],
    },
    {
      title: 'Horoscope',
      subtitle: 'Birth details for families who match horoscopes',
      editPath: '/my-profile/horoscope',
      rows: [
        ['Place of birth', birthPlace],
        ['Time of birth', horoscope.timeOfBirth],
        ['Manglik', labels.manglikLabel],
        ['Rashi', labels.rashiLabel],
        ['Nakshatra', labels.nakshatraLabel],
      ],
    },
    {
      title: 'Lifestyle and interests',
      subtitle: 'Your habits, hobbies and favourites',
      editPath: '/my-profile/lifestyle',
      rows: [
        ['Diet', labels.dietaryHabitsLabel],
        ['Drinking', labels.drinkingHabitsLabel],
        ['Smoking', labels.smokingHabitsLabel],
        ['Languages', labels.languagesLabels],
        ['Hobbies', labels.hobbiesLabels],
        ['Interests', labels.interestLabels],
        ['Music', labels.favMusicLabels],
        ['Sports', labels.sportsLabels],
        ['Books', labels.booksLabels],
        ['Favourite read', lifestyle.favRead],
        ['Movies', lifestyle.movies],
        ['TV shows', lifestyle.favTVShow],
        ['Cuisine', labels.cuisineLabels],
        ['Dishes I cook', lifestyle.foodICook],
        ['Dress style', labels.dressLabels],
        ['Favourite holiday', lifestyle.vacayDestination],
        ['Open to pets', yesNo(lifestyle.openToPets)],
        ['Owns a house', yesNo(lifestyle.ownAHouse)],
        ['Owns a car', yesNo(lifestyle.ownACar)],
      ],
    },
  ]
}

const EditableSection = ({ title, subtitle, editPath = '', rows }: Section) => {
  const values = rows.map(([label, value]) => [label, readValue(value)] as const)
  const filled = values.filter(([, value]) => value)
  const missing = values.filter(([, value]) => !value).map(([label]) => label)

  return (
    <SectionCard
      title={title}
      subtitle={subtitle}
      action={
        <Link
          to={editPath}
          aria-label={`Edit ${title.toLowerCase()}`}
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-brand-700 transition hover:bg-brand-50"
        >
          <PencilIcon className="h-5 w-5" />
        </Link>
      }
    >
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {filled.map(([label, value]) => (
          <div key={label} className={value.length > 60 ? 'sm:col-span-2' : undefined}>
            <dt className="text-sm text-slate-500">{label}</dt>
            <dd className="whitespace-pre-line break-words text-[15px] text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
      {missing.length > 0 && (
        <p className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
          Not filled: {missing.join(', ')}.{' '}
          <Link to={editPath} className="font-semibold text-brand-700 hover:text-brand-600">
            Add
          </Link>
        </p>
      )}
    </SectionCard>
  )
}

const privacyOptions: Array<{ value: PhotoPrivacy; label: string; text: string }> = [
  { value: 'all', label: 'All members', text: 'Profiles with open photos get more interests.' },
  {
    value: 'interest',
    label: 'Only members I am interested in',
    text: 'Members you send an interest to, whose interest you accept, or with whom you share your contact.',
  },
]

const PhotoPrivacyChoice = ({ saved, onSaved }: { saved: PhotoPrivacy; onSaved: () => Promise<unknown> }) => {
  const { post } = useApiClient()
  const [choice, setChoice] = useState(saved)
  const [saving, setSaving] = useState(false)

  const save = async (photoPrivacy: PhotoPrivacy) => {
    setChoice(photoPrivacy)
    setSaving(true)
    try {
      await post('profile/photoPrivacy', { photoPrivacy })
      await onSaved()
      showToast('Photo privacy saved.', 'success')
    } catch (err) {
      setChoice(saved)
      showToast(err instanceof Error ? err.message : 'Could not save. Please try again.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <fieldset disabled={saving} className="mt-5 border-t border-slate-100 pt-4">
      <legend className="float-left mb-2 w-full font-semibold text-slate-900">Who can see your photos?</legend>
      <div className="clear-both grid gap-2 sm:grid-cols-2">
        {privacyOptions.map(({ value, label, text }) => (
          <label
            key={value}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3.5 transition hover:border-slate-400 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50"
          >
            <input
              type="radio"
              name="photo-privacy"
              checked={choice === value}
              onChange={() => void save(value)}
              className="mt-1 h-4 w-4 flex-shrink-0 accent-brand-600"
            />
            <span>
              <span className="block text-[15px] font-medium text-slate-900">{label}</span>
              <span className="block text-sm text-slate-600">{text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const RADIUS = 26
const LENGTH = 2 * Math.PI * RADIUS

const CompletenessCard = ({ percent, next }: { percent: number; next?: Section }) => (
  <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
    <div className="relative h-16 w-16 flex-shrink-0">
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={RADIUS} fill="none" strokeWidth="5" className="stroke-slate-200" />
        <circle
          cx="32"
          cy="32"
          r={RADIUS}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - percent / 100)}
          className="stroke-emerald-600"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-slate-900">
        {percent}%
      </span>
    </div>
    <div className="min-w-[160px] flex-1">
      <p className="font-semibold text-slate-900">
        {percent === 100 ? 'Your profile is complete' : 'Complete your profile'}
      </p>
      <p className="text-sm text-slate-600">
        {next ? `Next: ${next.title.toLowerCase()}.` : 'Keep it up to date to get the best matches.'}
      </p>
    </div>
    {next && (
      <Link
        to={next.editPath ?? ''}
        className="max-[400px]:w-full rounded-full border border-brand-600 px-4 text-center py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
      >
        Add details
      </Link>
    )}
  </div>
)

export const MyProfilePage = () => {
  const { member, refreshMember } = useMember()
  const { profile, loading, error, refetch } = useMyProfileData()
  const { fetchLookup, fetchStates, fetchCities } = useLookup()
  const { countries } = useCountryLookup()
  const [birthPlace, setBirthPlace] = useState('')
  const [incomeLabel, setIncomeLabel] = useState('')
  const [uploading, setUploading] = useState(false)
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null)

  // "Photo privacy" in the account menu leads to the photos
  const loaded = profile !== null
  useEffect(() => {
    const showPhotos = () => {
      if (loaded && window.location.hash === '#photos') document.getElementById('photos')?.scrollIntoView({ block: 'start' })
    }
    showPhotos()
    window.addEventListener('hashchange', showPhotos)
    return () => window.removeEventListener('hashchange', showPhotos)
  }, [loaded])

  const income = profile?.basic.income
  useEffect(() => {
    if (!income) return
    void fetchLookup().then((lookup) => {
      setIncomeLabel(lookup.income?.find(({ value }) => String(value) === String(income))?.label ?? '')
    })
  }, [income, fetchLookup])

  const { countryOfBirth, stateOfBirth, cityOfBirth } = profile?.horoscope ?? {}
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const states = countryOfBirth ? await fetchStates(countryOfBirth) : []
      const cities = stateOfBirth ? await fetchCities(stateOfBirth) : []
      if (cancelled) return
      setBirthPlace(
        [
          cities.find(({ value }) => value === cityOfBirth)?.label,
          states.find(({ value }) => value === stateOfBirth)?.label,
          countries.find(({ value }) => value === countryOfBirth)?.label,
        ]
          .filter(Boolean)
          .join(', '),
      )
    }
    load().catch(() => undefined) // Only a label: the row then shows as not filled
    return () => {
      cancelled = true
    }
  }, [countryOfBirth, stateOfBirth, cityOfBirth, countries, fetchStates, fetchCities])

  if (!profile) {
    return loading ? (
      <Spinner label="Loading your profile" className="py-24" />
    ) : (
      <EmptyState title="We could not load your profile" action={<Button onClick={() => void refetch()}>Try again</Button>}>
        {error}
      </EmptyState>
    )
  }

  const photos = profile.miscellaneous.profilePic ?? []
  const sections = sectionsOf(profile, incomeLabel, birthPlace)
  const rows = sections.flatMap((section) => section.rows)
  const filledCount = rows.filter(([, value]) => readValue(value)).length + (photos.length > 0 ? 1 : 0)
  const percent = Math.round((filledCount / (rows.length + 1)) * 100)
  const next = sections
    .filter((section) => section.rows.some(([, value]) => !readValue(value)))
    .sort((a, b) => share(a) - share(b))[0]

  const request = async (path: string, init: RequestInit) => {
    const response = await fetch(`${API_BASE_URL}/profile/${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${window.localStorage.getItem('abhyasi-token')}` },
    })
    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      throw new Error(typeof body.err === 'string' ? body.err : body.message || 'That did not work. Please try again.')
    }
    await Promise.all([refetch(), refreshMember()])
  }

  const uploadPhoto = async (event: ChangeEvent<HTMLInputElement>, primary: boolean) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      showToast('Please choose a photo.', 'error')
      return
    }
    const body = new FormData()
    body.append('profilePhoto', file)
    body.append('primary', String(primary))
    setUploading(true)
    try {
      await request('uploadProfilePic', { method: 'POST', body })
      showToast('Photo added.', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not add the photo.', 'error')
    } finally {
      setUploading(false)
    }
  }

  const deletePhoto = async () => {
    const id = photoToDelete
    setPhotoToDelete(null)
    try {
      await request(`deleteProfilePic/${id}`, { method: 'DELETE' })
      showToast('Photo deleted.', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete the photo.', 'error')
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative h-80 overflow-hidden rounded-2xl bg-slate-800 sm:h-96">
        <MemberPhoto
          src={member.photo}
          gender={member.gender}
          alt=""
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
        />
        <MemberPhoto
          src={member.photo}
          gender={member.gender}
          alt="Your main photo"
          className="relative h-full w-full object-contain"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 bg-gradient-to-t from-slate-950/90 to-transparent px-5 pb-5 pt-20 text-white sm:px-6">
          <div>
            <h1 className="font-display text-3xl font-semibold">{profile.basic.name}</h1>
            <p className="text-[15px] text-white/90">{formatProfileCode(profile.miscellaneous.heartsId)}</p>
          </div>
          <div className="flex gap-2">
            <Link
              to={`/profile/${member._id}`}
              className="flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/30"
            >
              <EyeIcon className="h-5 w-5" aria-hidden="true" />
              Preview
            </Link>
            <label className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition focus-within:ring-2 focus-within:ring-brand-400 hover:bg-slate-100">
              <CameraIcon className="h-5 w-5" aria-hidden="true" />
              {uploading ? 'Uploading…' : 'Change photo'}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploading}
                onChange={(event) => void uploadPhoto(event, true)}
              />
            </label>
          </div>
        </div>
      </div>

      <CompletenessCard percent={percent} next={next} />

      <SpotlightCard />

      <div id="photos" className="scroll-mt-20">
      <SectionCard title="Photos" subtitle="Clear photos of your face bring more replies.">
        {Boolean(profile.miscellaneous.photoRequests) && (
          <p className="mb-4 rounded-xl bg-accent-50 px-4 py-3 text-sm font-medium text-accent-900">
            {profile.miscellaneous.photoRequests === 1 ? '1 member has' : `${profile.miscellaneous.photoRequests} members have`} asked to see your photo.
          </p>
        )}
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {photos.map((photo) => (
            <div key={photo.id} className="relative aspect-[3/4] overflow-hidden rounded-xl bg-slate-200">
              <MemberPhoto
                src={photoUrl(member._id, photo.id, 480)}
                gender={member.gender}
                alt={photo.primary ? 'Your main photo' : 'Your photo'}
                className="h-full w-full object-cover object-top"
              />
              {photo.primary && (
                <span className="absolute bottom-2 left-2 rounded-md bg-slate-950/70 px-2 py-0.5 text-xs font-medium text-white">
                  Main
                </span>
              )}
              <button
                type="button"
                onClick={() => setPhotoToDelete(photo.id)}
                aria-label="Delete this photo"
                className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/55 text-white transition hover:bg-slate-950/80"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          ))}
          <label className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 text-sm font-medium text-slate-700 transition focus-within:border-brand-600 hover:border-brand-500 hover:text-brand-700">
            <PlusIcon className="h-6 w-6" aria-hidden="true" />
            {uploading ? 'Uploading…' : 'Add photo'}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={uploading}
              onChange={(event) => void uploadPhoto(event, photos.length === 0)}
            />
          </label>
        </div>
        <PhotoPrivacyChoice
          saved={profile.miscellaneous.photoPrivacy ?? 'all'}
          onSaved={() => Promise.all([refetch(), refreshMember()])}
        />
      </SectionCard>
      </div>

      {sections.map((section) => (
        <EditableSection key={section.title} {...section} />
      ))}

      <ConfirmModal
        open={photoToDelete !== null}
        title="Delete this photo?"
        description="Other members will no longer see it."
        confirmLabel="Delete"
        onCancel={() => setPhotoToDelete(null)}
        onConfirm={() => void deletePhoto()}
      />
    </div>
  )
}

/** How much of a section is filled, from 0 to 1. */
function share({ rows }: Section) {
  return rows.filter(([, value]) => readValue(value)).length / rows.length
}
