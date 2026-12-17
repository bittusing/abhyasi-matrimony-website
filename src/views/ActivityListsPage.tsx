import { useEffect, useRef, useState } from 'react'
import { Link } from '@/lib/router'
import type { CardAction } from '../components/member/MatchCard'
import { EmptyState, MatchList } from '../components/member/MatchList'
import { PageHeader } from '../components/member/PageHeader'
import { Tabs } from '../components/member/Tabs'
import { useProfiles } from '../hooks/useProfiles'
import { useUpdateNotificationCount, type NotificationType } from '../hooks/useUpdateNotificationCount'

type ActivityListProps = {
  title: string
  subtitle: string
  endpoint: string
  actions: CardAction[]
  emptyTitle: string
  emptyText: string
  /** Opening the list marks its profiles as seen */
  notificationType?: NotificationType
}

const ActivityProfiles = ({ endpoint, actions, emptyTitle, emptyText, notificationType }: Omit<ActivityListProps, 'title' | 'subtitle'>) => {
  const { loadMore, refetch, chips: _chips, total: _total, ...list } = useProfiles(endpoint, { pageSize: 20, remember: true })
  const { updateNotificationCount } = useUpdateNotificationCount()
  const markedAsSeen = useRef(new Set<string>())

  useEffect(() => {
    if (!notificationType) return
    const unseen = list.profiles.map(({ id }) => id).filter((id) => !markedAsSeen.current.has(id))
    if (unseen.length === 0) return
    unseen.forEach((id) => markedAsSeen.current.add(id))
    void updateNotificationCount(unseen, notificationType)
  }, [notificationType, list.profiles, updateNotificationCount])

  return (
    <MatchList
      {...list}
      onRetry={() => void refetch()}
      onLoadMore={loadMore}
      actions={actions}
      empty={
        <EmptyState
          title={emptyTitle}
          action={
            <Link to="/matches" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
              See your matches
            </Link>
          }
        >
          {emptyText}
        </EmptyState>
      }
    />
  )
}

const ActivityListPage = ({ title, subtitle, ...list }: ActivityListProps) => (
  <>
    <PageHeader title={title} subtitle={subtitle} backTo="/activity" backLabel="Back to activity" />
    <ActivityProfiles {...list} />
  </>
)

const acceptedTabs = [
  {
    label: 'They accepted',
    endpoint: 'dashboard/getAcceptanceProfiles/acceptedMe',
    emptyText: 'When someone accepts an interest you sent, they appear here.',
    notificationType: 'acceptedMe' as const,
  },
  {
    label: 'You accepted',
    endpoint: 'dashboard/getAcceptanceProfiles/acceptedByMe',
    emptyText: 'Interests that you accept appear here.',
  },
]

export const AcceptedPage = () => {
  const [tab, setTab] = useState(acceptedTabs[0])
  return (
    <>
      <PageHeader
        title="Accepted interests"
        subtitle="You are both interested. Say hello."
        backTo="/activity"
        backLabel="Back to activity"
      />
      <Tabs tabs={acceptedTabs} current={tab} onChange={setTab} />
      <ActivityProfiles
        key={tab.endpoint}
        endpoint={tab.endpoint}
        // Only the person who received the interest can take the acceptance back.
        actions={tab === acceptedTabs[1] ? ['chat', 'contact', 'decline'] : ['chat', 'contact']}
        emptyTitle="Nothing here yet"
        emptyText={tab.emptyText}
        notificationType={tab.notificationType}
      />
    </>
  )
}

export const ReceivedPage = () => (
  <ActivityListPage
    title="Interests received"
    subtitle="Members who would like to know you."
    endpoint="interest/getInterests"
    actions={['accept', 'decline']}
    emptyTitle="No interests waiting"
    emptyText="New interests from members appear here for you to accept or decline."
    notificationType="interestReceived"
  />
)

export const SentPage = () => (
  <ActivityListPage
    title="Interests sent"
    subtitle="Waiting for their reply."
    endpoint="dashboard/getMyInterestedProfiles"
    actions={['shortlist', 'cancel-interest', 'chat']}
    emptyTitle="You have not sent any interest"
    emptyText="Send an interest to a match and follow it here."
    notificationType="interestSent"
  />
)

export const VisitorsPage = () => (
  <ActivityListPage
    title="Profile visitors"
    subtitle="Members who opened your profile."
    endpoint="dashboard/getProfileVisitors"
    actions={['interest', 'shortlist', 'ignore', 'chat']}
    emptyTitle="No visitors yet"
    emptyText="A complete profile with clear photos gets more visits."
  />
)

export const ShortlistedPage = () => (
  <ActivityListPage
    title="Shortlisted"
    subtitle="Profiles you saved for later."
    endpoint="dashboard/getMyShortlistedProfiles"
    actions={['interest', 'shortlist', 'chat']}
    emptyTitle="Your shortlist is empty"
    emptyText="Tap Shortlist on any profile to keep it here."
    notificationType="shortlistedProfile"
  />
)

type ContactTab = Omit<ActivityListProps, 'title' | 'subtitle'> & { label: string }

const contactTabs: ContactTab[] = [
  {
    label: 'Viewed by you',
    endpoint: 'dashboard/getMyUnlockedProfiles',
    actions: ['contact', 'chat'],
    emptyTitle: 'No contacts viewed yet',
    emptyText: "When you view a member's phone number with your plan, it is kept here.",
    notificationType: 'unlockedProfiles',
  },
  {
    label: 'Shared with you',
    endpoint: 'dashboard/contactsSharedWithMe',
    actions: ['contact', 'chat'],
    emptyTitle: 'Nobody has shared a contact yet',
    emptyText: 'When a member shares their phone number with you, you find it here. It does not use your contact views.',
    notificationType: 'contactSharedWithMe',
  },
  {
    label: 'Shared by you',
    endpoint: 'dashboard/contactsSharedByMe',
    actions: ['chat', 'stop-sharing'],
    emptyTitle: 'You have not shared your contact',
    emptyText: 'Open a profile and choose "Share my contact" to let that member see your phone number.',
  },
]

export const ContactsPage = () => {
  const [tab, setTab] = useState(contactTabs[0])
  const { label, ...list } = tab
  return (
    <>
      <PageHeader title="Contacts" subtitle="Phone numbers you can open any time." backTo="/activity" backLabel="Back to activity" />
      <Tabs tabs={contactTabs} current={tab} onChange={setTab} />
      <ActivityProfiles key={label} {...list} />
    </>
  )
}

export const DeclinedPage = () => (
  <ActivityListPage
    title="Declined by you"
    subtitle="Changed your mind? You can still accept."
    endpoint="dashboard/getMyDeclinedProfiles"
    actions={['accept-again']}
    emptyTitle="You have not declined anyone"
    emptyText="Interests that you decline are kept here."
    notificationType="iDeclined"
  />
)

export const DeclinedByThemPage = () => (
  <ActivityListPage
    title="Not interested"
    subtitle="Members who declined your interest."
    endpoint="dashboard/getUsersWhoHaveDeclinedMe"
    actions={[]}
    emptyTitle="Nothing here"
    emptyText="Nobody has declined your interest."
    notificationType="theyDeclined"
  />
)

export const IgnoredPage = () => (
  <ActivityListPage
    title="Ignored"
    subtitle="These members are hidden from your matches."
    endpoint="dashboard/getAllIgnoredProfiles"
    actions={['unignore']}
    emptyTitle="You have not ignored anyone"
    emptyText="Profiles that you ignore are kept here."
    notificationType="ignoredProfile"
  />
)

export const BlockedPage = () => (
  <ActivityListPage
    title="Blocked"
    subtitle="These members cannot see or contact you."
    endpoint="dashboard/getMyBlockedProfiles"
    actions={['unblock']}
    emptyTitle="You have not blocked anyone"
    emptyText="Members that you block are kept here."
    notificationType="blockedProfile"
  />
)
