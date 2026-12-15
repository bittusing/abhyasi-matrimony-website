'use client'

import dynamic from 'next/dynamic'

const ShortlistedProfilesPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.ShortlistedProfilesPage), { ssr: false })

export default function Page() {
  return <ShortlistedProfilesPage />
}
