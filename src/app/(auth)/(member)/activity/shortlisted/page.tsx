'use client'

import dynamic from 'next/dynamic'

const ShortlistedPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.ShortlistedPage), { ssr: false })

export default function Page() {
  return <ShortlistedPage />
}
