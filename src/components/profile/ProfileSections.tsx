import { useState, type ComponentType, type ReactNode, type SVGProps } from 'react'
import {
  AcademicCapIcon,
  ArrowsUpDownIcon,
  BanknotesIcon,
  BookOpenIcon,
  BriefcaseIcon,
  BuildingOffice2Icon,
  EnvelopeIcon,
  GlobeAltIcon,
  HomeIcon,
  HomeModernIcon,
  LanguageIcon,
  MapPinIcon,
  PhoneIcon,
  ShareIcon,
  UserGroupIcon,
  UserIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'
import { CheckCircleIcon } from '@heroicons/react/24/solid'
import { cn } from '@/lib/cn'
import { useMember } from '../../context/MemberContext'
import type { ProfileViewData } from '../../types/profile'
import type { PartnerWish } from '../../types/profileView'
import { readValue, type DetailRow } from '../member/DetailCard'
import { MemberPhoto } from '../member/MemberPhoto'
import { RingsIcon } from '../member/RingsIcon'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

const Section = ({ title, part, children }: { title: string; part?: string; children: ReactNode }) => (
  <section data-part={part} className="scroll-mt-16 border-t border-slate-200 px-5 py-6 first:border-t-0">
    <h2 className="font-display text-lg font-semibold text-slate-900">{title}</h2>
    <div className="mt-4 space-y-5">{children}</div>
  </section>
)

const Text = ({ children }: { children?: string }) =>
  children ? <p className="whitespace-pre-line break-words text-[15px] leading-6 text-slate-700">{children}</p> : null

/** Short facts with an icon, two in a row. */
const FactGrid = ({ facts }: { facts: Array<[Icon, label: string, value?: string]> }) => (
  <ul className="grid gap-x-6 gap-y-4 min-[420px]:grid-cols-2">
    {facts
      .filter(([, , value]) => readValue(value))
      .map(([FactIcon, label, value]) => (
        <li key={label} className="flex items-start gap-3 text-[15px] leading-6 text-slate-800">
          <FactIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-slate-500" aria-hidden="true" />
          <span className="min-w-0 break-words">
            <span className="sr-only">{label}: </span>
            {value}
          </span>
        </li>
      ))}
  </ul>
)

/** One line with a round icon, e.g. a degree and where it was earned. */
const IconRows = ({ rows }: { rows: Array<[Icon, label: string, value?: string | null]> }) => {
  const filled = rows.filter(([, , value]) => readValue(value))
  if (filled.length === 0) return null
  return (
    <ul className="space-y-4">
      {filled.map(([RowIcon, label, value]) => (
        <li key={label} className="flex items-center gap-3.5">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <RowIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block break-words text-[15px] font-medium text-slate-900">{value}</span>
            <span className="block text-sm text-slate-500">{label}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

const DetailList = ({ rows }: { rows: DetailRow[] }) => {
  const filled = rows.map(([label, value]) => [label, readValue(value)]).filter(([, value]) => value)
  if (filled.length === 0) return null
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
      {filled.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-slate-500">{label}</dt>
          <dd className="break-words text-[15px] text-slate-900">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const Chips = ({ values }: { values: string[] }) => (
  <ul className="flex flex-wrap gap-2">
    {values.map((value) => (
      <li key={value} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-800">
        {value}
      </li>
    ))}
  </ul>
)

const outlined =
  'rounded-full border border-brand-600 px-5 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:cursor-wait disabled:opacity-50'

type ContactProps = { profile: ProfileViewData; isOwn: boolean; busy: boolean; onViewContact: () => void; onShare: () => void; onStopSharing: () => void }

const ContactSection = ({ profile, isOwn, busy, onViewContact, onShare, onStopSharing }: ContactProps) => {
  const { contactDetails: contact, isUnlocked, name } = profile
  const numbers = (
    [
      [PhoneIcon, 'Phone number', contact?.phoneNumber, 'tel:'],
      [PhoneIcon, 'Other phone', contact?.altMobileNumber, 'tel:'],
      [PhoneIcon, 'Landline', contact?.landline, 'tel:'],
      [EnvelopeIcon, 'Email', contact?.email, 'mailto:'],
      [EnvelopeIcon, 'Other email', contact?.alternateEmail, 'mailto:'],
    ] as const
  ).filter(([, , value]) => readValue(value))

  return (
    <Section title="Contact" part="contact">
      {isUnlocked && contact ? (
        <>
          <p className="text-sm text-slate-600">
            {profile.contactSharedWithMe && `${contact.name || name} has shared these with you. `}
            {!isOwn && 'Please call at a suitable time.'}
          </p>
          <ul className="space-y-4">
            {numbers.map(([RowIcon, label, value, link]) => (
              <li key={label} className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <RowIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <a href={`${link}${value}`} className="block break-words text-base font-semibold text-brand-700 hover:text-brand-600">
                    {value}
                  </a>
                  <span className="block text-sm text-slate-500">{label}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        !profile.isBlocked && (
          <>
            <ul className="space-y-4" aria-label="Phone number and email are hidden">
              {(
                [
                  [PhoneIcon, '+91 ••••• •••••', 'Phone number'],
                  [EnvelopeIcon, '•••••••@•••••', 'Email'],
                ] as const
              ).map(([RowIcon, dots, label]) => (
                <li key={label} className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                    <RowIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[15px] tracking-wide text-slate-700" aria-hidden="true">
                      {dots}
                    </span>
                    <span className="block text-sm text-slate-500">{label}</span>
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" onClick={onViewContact} className={cn(outlined, 'w-full')}>
              View contact details
            </button>
          </>
        )
      )}

      {!isOwn && !profile.isBlocked && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-slate-50 p-4">
          <ShareIcon className="h-5 w-5 flex-shrink-0 text-slate-500" aria-hidden="true" />
          <p className="min-w-[170px] flex-1 text-sm text-slate-700">
            {profile.contactSharedByMe ? `${name} can see your phone number and email.` : `Let ${name} see your phone number and email.`}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={profile.contactSharedByMe ? onStopSharing : onShare}
            className="py-1.5 text-sm font-semibold text-brand-700 hover:text-brand-600 disabled:opacity-50"
          >
            {profile.contactSharedByMe ? 'Stop sharing' : 'Share my contact'}
          </button>
        </div>
      )}
    </Section>
  )
}

const LONG_VALUE = 70

const WishRow = ({ label, value, isMatched }: PartnerWish) => {
  const [open, setOpen] = useState(false)
  const isLong = value.length > LONG_VALUE
  return (
    <li className="flex items-start gap-4 py-3">
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-slate-500">{label}</span>
        <span className="block break-words text-[15px] text-slate-900">
          {isLong && !open ? `${value.slice(0, value.lastIndexOf(',', LONG_VALUE) > 0 ? value.lastIndexOf(',', LONG_VALUE) : LONG_VALUE)}… ` : `${value} `}
          {isLong && (
            <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-sm font-semibold text-brand-700 hover:text-brand-600">
              {open ? 'View less' : 'View more'}
            </button>
          )}
        </span>
      </span>
      {isMatched ? (
        <CheckCircleIcon className="mt-2 h-6 w-6 flex-shrink-0 text-emerald-600" role="img" aria-label="You match" />
      ) : (
        <span className="mt-2 h-6 w-6 flex-shrink-0 rounded-full border-2 border-slate-300" role="img" aria-label="You do not match" />
      )}
    </li>
  )
}

const wishGroups = [
  { section: 'basic', title: 'Basic details' },
  { section: 'career', title: 'Education and occupation' },
  { section: 'horoscope', title: 'Horoscope' },
] as const

const LookingFor = ({ profile, isOwn }: { profile: ProfileViewData; isOwn: boolean }) => {
  const { member } = useMember()
  const [they, their] = profile.gender === 'Male' ? ['he', 'his'] : ['she', 'her']
  const wishes = profile.lookingFor
  // Someone without a partner preference is compared with the viewer instead.
  const common = profile.matchDetails?.matchData ?? []
  const rows: PartnerWish[] = wishes.length > 0 ? wishes : isOwn ? [] : common.map(({ label, isMatched }) => ({ section: 'basic', label, value: isMatched ? 'In line with yours' : 'Different from yours', isMatched }))
  const count = rows.filter(({ isMatched }) => isMatched).length

  return (
    <Section title={isOwn ? 'What you are looking for' : wishes.length > 0 ? `What ${they} is looking for` : 'How you match'} part="looking-for">
      {rows.length === 0 && (
        <p className="text-[15px] text-slate-600">{isOwn ? 'You have not filled in your partner preference yet.' : `${profile.name} has not said this yet.`}</p>
      )}
      {!isOwn && rows.length > 0 && (
        <div className="flex items-center gap-4">
          <div className="flex flex-shrink-0 -space-x-3">
            <MemberPhoto src={profile.avatar} gender={profile.gender} alt="" className="h-14 w-14 rounded-full border-2 border-white bg-slate-200 object-cover object-top" />
            <MemberPhoto src={member.photo} gender={member.gender} alt="" className="h-14 w-14 rounded-full border-2 border-white bg-slate-200 object-cover object-top" />
          </div>
          <p className="text-[15px] text-slate-800">
            You match{' '}
            <span className="font-semibold">
              {count}/{rows.length}
            </span>{' '}
            {wishes.length > 0 ? `of ${their} preferences` : 'basic details'}
          </p>
        </div>
      )}
      {wishGroups.map(({ section, title }) => {
        const group = rows.filter((wish) => wish.section === section)
        if (group.length === 0) return null
        return (
          <div key={section}>
            {wishes.length > 0 && <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>}
            <ul className="divide-y divide-slate-100">
              {group.map((wish) => (
                <WishRow key={wish.label} {...wish} {...(isOwn && { isMatched: true })} />
              ))}
            </ul>
          </div>
        )
      })}
    </Section>
  )
}

const people = (total: number | undefined, married: number | undefined, one: string, many: string) =>
  total === undefined ? '' : total === 0 ? `No ${many}` : `${total} ${total === 1 ? one : many}${married ? `, ${married} married` : ''}`

/** Everything below the photo of a profile. Anything that is not filled in is left out. */
export const ProfileSections = ({ profile, isOwn, ...contact }: ContactProps) => {
  const { familyDetails: family, kundaliDetails: kundali, lifestyleData: lifestyle } = profile
  const income = readValue(profile.income) && profile.income !== 'Not specified' ? `${profile.income} p.a.` : ''
  const faith = [profile.religion, profile.caste].filter(Boolean).join(' • ')
  const hasAny = (...values: Array<DetailRow[1]>) => values.some((value) => readValue(value))

  return (
    <div className="pb-2">
      <Section title={`About ${isOwn ? 'me' : profile.name}`} part="about">
        <FactGrid
          facts={[
            [ArrowsUpDownIcon, 'Height', profile.height],
            [MapPinIcon, 'Lives in', profile.location],
            [UserGroupIcon, 'Religion and caste', faith],
            [BanknotesIcon, 'Yearly income', income],
            [LanguageIcon, 'Mother tongue', profile.motherTongue],
            [RingsIcon, 'Marital status', profile.maritalStatus],
          ]}
        />
        <Text>{profile.aboutMe}</Text>
        <DetailList
          rows={[
            ['Body type', profile.bodyType],
            ['Disability', profile.disability],
            ['Thalassemia', profile.thalassemia],
            ['HIV positive', profile.hivPositive],
          ]}
        />
      </Section>

      {profile.inCommon.length > 0 && (
        <Section title="What you have in common">
          <Chips values={profile.inCommon} />
        </Section>
      )}

      {hasAny(profile.qualification, profile.otherUGDegree, profile.school, profile.aboutEducation) && (
        <Section title="Education">
          <Text>{profile.aboutEducation}</Text>
          <IconRows
            rows={[
              [AcademicCapIcon, 'Highest qualification', profile.qualification],
              [BookOpenIcon, 'Other degree', profile.otherUGDegree],
              [BuildingOffice2Icon, 'School', profile.school],
            ]}
          />
        </Section>
      )}

      {hasAny(profile.occupation, profile.employedIn, profile.organisationName, profile.aboutCareer) && (
        <Section title="Career">
          <Text>{profile.aboutCareer}</Text>
          <IconRows
            rows={[
              [BriefcaseIcon, 'Occupation', profile.occupation],
              [BuildingOffice2Icon, 'Organisation', [profile.organisationName, profile.employedIn].filter(Boolean).join(' • ')],
              [BanknotesIcon, 'Yearly income', income],
              [GlobeAltIcon, 'Open to settling abroad', profile.interestedInSettlingAbroad],
            ]}
          />
        </Section>
      )}

      <ContactSection profile={profile} isOwn={isOwn} {...contact} />

      <Section title="Family" part="family">
        <Text>{family?.aboutMyFamily}</Text>
        <IconRows
          rows={[
            [HomeIcon, 'Family', [family?.familyType, family?.familyStatus, family?.familyValues].filter(Boolean).join(' • ')],
            [UserIcon, 'Father', family?.fatherOccupation],
            [UserIcon, 'Mother', family?.motherOccupation],
            [UsersIcon, 'Brothers', people(family?.brothers, family?.marriedBrothers, 'brother', 'brothers')],
            [UsersIcon, 'Sisters', people(family?.sisters, family?.marriedSisters, 'sister', 'sisters')],
            [BanknotesIcon, 'Family income', family?.familyIncome],
            [MapPinIcon, 'Family based in', family?.familyBasedOutOf],
            [HomeModernIcon, 'Gothra', family?.gothra],
          ]}
        />
        {family?.livingWithParents && <Chips values={[family.livingWithParents === 'No' ? 'Not living with parents' : 'Living with parents']} />}
      </Section>

      <Section title="Horoscope">
        <DetailList
          rows={[
            ['Date of birth', profile.dateOfBirth],
            ['Time of birth', kundali?.timeOfBirth],
            ['Place of birth', [kundali?.city, kundali?.state, kundali?.country].filter(Boolean).join(', ')],
            ['Manglik', kundali?.manglik],
            ['Rashi', kundali?.rashi],
            ['Nakshatra', kundali?.nakshatra],
          ]}
        />
      </Section>

      {lifestyle && hasAny(...Object.values(lifestyle)) && (
        <Section title="Lifestyle and interests">
          <DetailList
            rows={[
              ['Diet', lifestyle.dietaryHabits],
              ['Drinking', lifestyle.drinkingHabits],
              ['Smoking', lifestyle.smokingHabits],
              ['Languages', lifestyle.languages],
              ['Hobbies', lifestyle.hobbies],
              ['Interests', lifestyle.interest],
              ['Music', lifestyle.favMusic],
              ['Sports', lifestyle.sports],
              ['Books', lifestyle.books],
              ['Favourite read', lifestyle.favRead],
              ['Movies', lifestyle.movies],
              ['TV shows', lifestyle.favTVShow],
              ['Cuisine', lifestyle.cuisine],
              ['Dishes they cook', lifestyle.foodICook],
              ['Dress style', lifestyle.dress],
              ['Favourite holiday', lifestyle.vacayDestination],
              ['Open to pets', lifestyle.openToPets],
              ['Owns a house', lifestyle.ownAHouse],
              ['Owns a car', lifestyle.ownACar],
            ]}
          />
        </Section>
      )}

      <LookingFor profile={profile} isOwn={isOwn} />
    </div>
  )
}
