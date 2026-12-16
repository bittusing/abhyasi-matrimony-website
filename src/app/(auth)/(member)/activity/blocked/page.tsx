'use client'

import dynamic from 'next/dynamic'

const BlockedPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.BlockedPage), { ssr: false })

export default function Page() {
  return <BlockedPage />
}
