'use client'

import dynamic from 'next/dynamic'

const InterestReceivedPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.InterestReceivedPage), { ssr: false })

export default function Page() {
  return <InterestReceivedPage />
}
