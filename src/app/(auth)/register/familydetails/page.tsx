'use client'

import dynamic from 'next/dynamic'

const FamilyDetailsPage = dynamic(() => import('@/views/FamilyDetailsPage').then((m) => m.FamilyDetailsPage), { ssr: false })

export default function Page() {
  return <FamilyDetailsPage />
}
