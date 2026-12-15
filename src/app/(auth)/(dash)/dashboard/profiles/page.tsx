'use client'

import dynamic from 'next/dynamic'

const AllProfilesPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.AllProfilesPage), { ssr: false })

export default function Page() {
  return <AllProfilesPage />
}
