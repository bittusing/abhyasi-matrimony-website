'use client'

import dynamic from 'next/dynamic'

const UnlockedProfilesPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.UnlockedProfilesPage), { ssr: false })

export default function Page() {
  return <UnlockedProfilesPage />
}
