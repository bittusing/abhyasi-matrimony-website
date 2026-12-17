import { ChevronRightIcon } from '@heroicons/react/24/outline'
import { Link } from '@/lib/router'
import { MemberPhoto } from '../components/member/MemberPhoto'
import { SpotlightCard } from '../components/member/SpotlightCard'
import { UpgradeCard } from '../components/member/UpgradeCard'
import { useNotificationCountContext } from '../context/NotificationCountContext'
import type { ActivityList } from '../hooks/useNotificationCounts'
import { useProfiles } from '../hooks/useProfiles'
import type { MatchProfile } from '../types/match'

const tiles: Array<{ label: string; to: string; lists: ActivityList[] }> = [
  { label: 'Accepted', to: '/activity/accepted', lists: ['accepted', 'acceptedByMe'] },
  { label: 'Received', to: '/activity/received', lists: ['interestReceived'] },
  { label: 'Sent', to: '/activity/sent', lists: ['interestSent'] },
  { label: 'Shortlisted', to: '/activity/shortlisted', lists: ['shortlisted'] },
  { label: 'Contacts', to: '/activity/contacts', lists: ['unlockedProfiles', 'contactSharedWithMe'] },
  { label: 'Declined', to: '/activity/declined', lists: ['iDeclined'] },
  { label: 'Not interested', to: '/activity/declined-me', lists: ['theyDeclined'] },
  { label: 'Ignored', to: '/activity/ignored', lists: ['ignored'] },
  { label: 'Blocked', to: '/activity/blocked', lists: ['blocked'] },
]

const news: ActivityList[] = ['interestReceived', 'accepted', 'contactSharedWithMe']

type SectionProps = {
  title: string
  subtitle: string
  endpoint: string
  to: string
  /** Large photo cards for the list that matters most */
  large?: boolean
  emptyText?: string
}

const LargeCard = ({ profile }: { profile: MatchProfile }) => (
  <Link
    to={`/profile/${profile.id}`}
    prefetch={false}
    className="relative block h-60 w-44 flex-shrink-0 overflow-hidden rounded-xl bg-slate-200"
  >
    <MemberPhoto
      src={profile.photo}
      gender={profile.gender}
      alt=""
      className="h-full w-full object-cover object-top"
    />
    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-3 pb-3 pt-12 text-white">
      <p className="truncate font-semibold">
        {profile.name}
        {profile.age ? `, ${profile.age}` : ''}
      </p>
      <p className="truncate text-xs">{[profile.height, profile.city].filter(Boolean).join(' • ')}</p>
      <p className="truncate text-xs">{profile.occupation}</p>
    </div>
  </Link>
)

const SmallCard = ({ profile }: { profile: MatchProfile }) => (
  <Link
    to={`/profile/${profile.id}`}
    prefetch={false}
    className="block w-36 flex-shrink-0 rounded-xl border border-slate-200 p-4 text-center transition hover:border-brand-300"
  >
    <MemberPhoto
      src={profile.photo}
      gender={profile.gender}
      alt=""
      className="mx-auto h-20 w-20 rounded-full object-cover object-top"
    />
    <p className="mt-2.5 truncate text-sm font-semibold text-slate-900">
      {profile.name}
      {profile.age ? `, ${profile.age}` : ''}
    </p>
    <p className="truncate text-xs text-slate-600">{profile.city}</p>
    <p className="truncate text-xs text-slate-600">{profile.occupation}</p>
  </Link>
)

const ActivitySection = ({ title, subtitle, endpoint, to, large, emptyText }: SectionProps) => {
  const { profiles, total, loading, upgradeMessage } = useProfiles(endpoint)
  // An empty section says nothing useful, unless it explains what will appear in it.
  if (!loading && !upgradeMessage && profiles.length === 0 && !emptyText) return null
  const Card = large ? LargeCard : SmallCard

  return (
    <section className="rounded-2xl bg-white py-5 shadow-sm">
      <Link to={to} className="group flex items-center gap-3 px-5">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {title}
            {profiles.length > 0 && <span className="font-normal text-slate-500"> ({total})</span>}
          </h2>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>
        <ChevronRightIcon
          className="h-5 w-5 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-brand-700"
          aria-hidden="true"
        />
      </Link>
      {upgradeMessage ? (
        <div className="px-5 pt-4">
          <UpgradeCard message={upgradeMessage} />
        </div>
      ) : !loading && profiles.length === 0 ? (
        <p className="px-5 pt-3 text-sm text-slate-500">{emptyText}</p>
      ) : (
        <div className="scrollbar-hide mt-4 flex gap-3 overflow-x-auto px-5">
          {loading
            ? [0, 1, 2].map((key) => (
                <div
                  key={key}
                  className={`flex-shrink-0 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none ${
                    large ? 'h-60 w-44' : 'h-[168px] w-36'
                  }`}
                />
              ))
            : profiles.map((profile) => <Card key={profile.id} profile={profile} />)}
        </div>
      )}
    </section>
  )
}

export const ActivityPage = () => {
  const { totals, counts } = useNotificationCountContext()

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Activity</h1>
      <nav
        aria-label="Activity lists"
        className="scrollbar-hide -mx-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:px-0"
      >
        {tiles.map((tile) => {
          const total = tile.lists.reduce((sum, list) => sum + totals[list], 0)
          // Only what other members did is news
          const unseen = tile.lists.filter((list) => news.includes(list)).reduce((sum, list) => sum + counts[list], 0)
          return (
            <Link
              key={tile.to}
              to={tile.to}
              className="relative w-28 flex-shrink-0 rounded-xl bg-white px-3 py-3.5 text-center shadow-sm transition hover:bg-brand-50"
            >
              <span className="block font-display text-2xl font-semibold text-slate-900">{total}</span>
              <span className="block truncate text-sm text-slate-600">{tile.label}</span>
              {unseen > 0 && (
                <span className="absolute right-2 top-2 rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold leading-4 text-white">
                  {unseen} new
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <ActivitySection
        title="Interests received"
        subtitle="Accept or decline to let them know"
        endpoint="interest/getInterests"
        to="/activity/received"
        large
        emptyText="No interests are waiting for your reply."
      />
      <SpotlightCard />
      <ActivitySection
        title="Accepted your interest"
        subtitle="You are both interested. Start a conversation"
        endpoint="dashboard/getAcceptanceProfiles/acceptedMe"
        to="/activity/accepted"
        large
      />
      <ActivitySection
        title="Profile visitors"
        subtitle="Members who opened your profile"
        endpoint="dashboard/getProfileVisitors"
        to="/activity/visitors"
        emptyText="No visitors yet. Clear photos bring more visits."
      />
      <ActivitySection
        title="Shortlisted"
        subtitle="Profiles you saved for later"
        endpoint="dashboard/getMyShortlistedProfiles"
        to="/activity/shortlisted"
      />
      <ActivitySection
        title="Interests sent"
        subtitle="Waiting for their reply"
        endpoint="dashboard/getMyInterestedProfiles"
        to="/activity/sent"
      />
    </div>
  )
}
