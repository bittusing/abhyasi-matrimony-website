import { useEffect } from 'react'
import { ChevronRightIcon } from '@heroicons/react/24/outline'
import { Link } from '@/lib/router'
import { Spinner } from '../components/common/Spinner'
import { EmptyState } from '../components/member/MatchList'
import { MemberPhoto } from '../components/member/MemberPhoto'
import { PageHeader } from '../components/member/PageHeader'
import { useProfiles } from '../hooks/useProfiles'
import { useUpdateNotificationCount } from '../hooks/useUpdateNotificationCount'
import { useNotificationCountContext } from '../context/NotificationCountContext'

/** What other members did: interests received and interests accepted. */
export const NotificationPage = () => {
  const received = useProfiles('interest/getInterests', { pageSize: 50 })
  const accepted = useProfiles('dashboard/getAcceptanceProfiles/acceptedMe', { pageSize: 50 })
  const { updateNotificationCount } = useUpdateNotificationCount()
  const { refetch } = useNotificationCountContext()
  const loading = received.loading || accepted.loading

  // Opening this page clears the number on the bell.
  useEffect(() => {
    if (loading) return
    const ids = (list: typeof received) => list.profiles.map(({ id }) => id)
    void Promise.all([
      updateNotificationCount(ids(received), 'interestReceived'),
      updateNotificationCount(ids(accepted), 'acceptedMe'),
    ]).then(refetch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading])

  const items = [
    ...received.profiles.map((profile) => ({ profile, text: 'sent you an interest', to: '/activity/received' })),
    ...accepted.profiles.map((profile) => ({ profile, text: 'accepted your interest', to: '/activity/accepted' })),
  ]

  return (
    <>
      <PageHeader title="Notifications" />
      {loading ? (
        <Spinner label="Loading notifications" className="py-16" />
      ) : items.length === 0 ? (
        <EmptyState title="You are all caught up">
          We tell you here when someone sends you an interest or accepts yours.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-sm">
          {items.map(({ profile, text, to }) => (
            <li key={`${to}-${profile.id}`}>
              <Link to={to} className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50">
                <MemberPhoto
                  src={profile.photo}
                  gender={profile.gender}
                  alt=""
                  className="h-12 w-12 rounded-full object-cover object-top"
                />
                <p className="min-w-0 flex-1 text-[15px] text-slate-700">
                  <span className="font-semibold text-slate-900">{profile.name}</span> {text}
                </p>
                <ChevronRightIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
