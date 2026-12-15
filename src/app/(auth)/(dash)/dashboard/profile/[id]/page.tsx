'use client'

import dynamic from 'next/dynamic'

const ProfileViewPage = dynamic(() => import('@/views/ProfileViewPage').then((m) => m.ProfileViewPage), { ssr: false })

export default function Page() {
  return <ProfileViewPage />
}
