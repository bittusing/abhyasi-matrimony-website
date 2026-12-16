'use client'

import dynamic from 'next/dynamic'

const DeclinedPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.DeclinedPage), { ssr: false })

export default function Page() {
  return <DeclinedPage />
}
