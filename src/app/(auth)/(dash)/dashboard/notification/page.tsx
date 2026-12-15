'use client'

import dynamic from 'next/dynamic'

const NotificationPage = dynamic(() => import('@/views/NotificationPage').then((m) => m.NotificationPage), { ssr: false })

export default function Page() {
  return <NotificationPage />
}
