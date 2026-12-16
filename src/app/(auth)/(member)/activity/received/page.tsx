'use client'

import dynamic from 'next/dynamic'

const ReceivedPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.ReceivedPage), { ssr: false })

export default function Page() {
  return <ReceivedPage />
}
