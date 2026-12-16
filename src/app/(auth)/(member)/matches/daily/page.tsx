'use client'

import dynamic from 'next/dynamic'

const DailyPicksPage = dynamic(() => import('@/views/MatchesPage').then((m) => m.DailyPicksPage), { ssr: false })

export default function Page() {
  return <DailyPicksPage />
}
