'use client'

import dynamic from 'next/dynamic'

const PersonalDetailsPage = dynamic(() => import('@/views/PersonalDetailsPage').then((m) => m.PersonalDetailsPage), { ssr: false })

export default function Page() {
  return <PersonalDetailsPage />
}
