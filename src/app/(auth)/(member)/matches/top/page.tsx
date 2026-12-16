'use client'

import dynamic from 'next/dynamic'

const TopProfilesPage = dynamic(() => import('@/views/MatchesPage').then((m) => m.TopProfilesPage), { ssr: false })

export default function Page() {
  return <TopProfilesPage />
}
