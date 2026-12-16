'use client'

import dynamic from 'next/dynamic'

const AcceptedPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.AcceptedPage), { ssr: false })

export default function Page() {
  return <AcceptedPage />
}
