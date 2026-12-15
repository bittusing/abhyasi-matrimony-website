'use client'

import dynamic from 'next/dynamic'

const JustJoinedPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.JustJoinedPage), { ssr: false })

export default function Page() {
  return <JustJoinedPage />
}
