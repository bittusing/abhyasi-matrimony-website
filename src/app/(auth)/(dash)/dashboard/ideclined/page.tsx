'use client'

import dynamic from 'next/dynamic'

const IDeclinedPage = dynamic(() => import('@/views/ProfileListsPage').then((m) => m.IDeclinedPage), { ssr: false })

export default function Page() {
  return <IDeclinedPage />
}
