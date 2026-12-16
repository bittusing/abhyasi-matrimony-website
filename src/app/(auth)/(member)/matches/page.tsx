'use client'

import dynamic from 'next/dynamic'

const AllMatchesPage = dynamic(() => import('@/views/MatchesPage').then((m) => m.AllMatchesPage), { ssr: false })

export default function Page() {
  return <AllMatchesPage />
}
