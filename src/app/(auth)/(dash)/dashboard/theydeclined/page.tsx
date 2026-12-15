'use client'

import dynamic from 'next/dynamic'

const TheyDeclinedPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.TheyDeclinedPage), { ssr: false })

export default function Page() {
  return <TheyDeclinedPage />
}
