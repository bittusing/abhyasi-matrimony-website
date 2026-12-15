'use client'

import dynamic from 'next/dynamic'

const IgnoredProfilesPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.IgnoredProfilesPage), { ssr: false })

export default function Page() {
  return <IgnoredProfilesPage />
}
