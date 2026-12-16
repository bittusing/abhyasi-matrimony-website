'use client'

import dynamic from 'next/dynamic'

const IgnoredPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.IgnoredPage), { ssr: false })

export default function Page() {
  return <IgnoredPage />
}
