'use client'

import dynamic from 'next/dynamic'

const SentPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.SentPage), { ssr: false })

export default function Page() {
  return <SentPage />
}
