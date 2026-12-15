'use client'

import dynamic from 'next/dynamic'

const BlockedProfilesPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.BlockedProfilesPage), { ssr: false })

export default function Page() {
  return <BlockedProfilesPage />
}
