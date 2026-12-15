'use client'

import dynamic from 'next/dynamic'

const DailyRecommendationsPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.DailyRecommendationsPage), { ssr: false })

export default function Page() {
  return <DailyRecommendationsPage />
}
