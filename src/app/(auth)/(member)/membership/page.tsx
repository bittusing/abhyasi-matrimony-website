'use client'

import dynamic from 'next/dynamic'

const MembershipPage = dynamic(() => import('@/views/MembershipPage').then((m) => m.MembershipPage), { ssr: false })

export default function Page() {
  return <MembershipPage />
}
