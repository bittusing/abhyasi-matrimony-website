'use client'

import dynamic from 'next/dynamic'

const SRCMDetailsPage = dynamic(() => import('@/views/SRCMDetailsPage').then((m) => m.SRCMDetailsPage), { ssr: false })

export default function Page() {
  return <SRCMDetailsPage />
}
