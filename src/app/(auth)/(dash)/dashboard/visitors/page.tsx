'use client'

import dynamic from 'next/dynamic'

const ProfileVisitorsPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.ProfileVisitorsPage), { ssr: false })

export default function Page() {
  return <ProfileVisitorsPage />
}
