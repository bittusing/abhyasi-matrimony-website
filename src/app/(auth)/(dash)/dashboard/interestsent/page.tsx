'use client'

import dynamic from 'next/dynamic'

const InterestSentPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.InterestSentPage), { ssr: false })

export default function Page() {
  return <InterestSentPage />
}
