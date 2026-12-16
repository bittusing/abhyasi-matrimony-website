'use client'

import dynamic from 'next/dynamic'

const MyProfilePage = dynamic(() => import('@/views/MyProfilePage').then((m) => m.MyProfilePage), { ssr: false })

export default function Page() {
  return <MyProfilePage />
}
