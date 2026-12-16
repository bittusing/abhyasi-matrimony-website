'use client'

import dynamic from 'next/dynamic'

const VisitorsPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.VisitorsPage), { ssr: false })

export default function Page() {
  return <VisitorsPage />
}
