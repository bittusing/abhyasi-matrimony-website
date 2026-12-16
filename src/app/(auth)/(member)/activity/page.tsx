'use client'

import dynamic from 'next/dynamic'

const ActivityPage = dynamic(() => import('@/views/ActivityPage').then((m) => m.ActivityPage), { ssr: false })

export default function Page() {
  return <ActivityPage />
}
