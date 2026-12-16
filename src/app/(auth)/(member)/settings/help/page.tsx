'use client'

import dynamic from 'next/dynamic'

const HelpCenterPage = dynamic(() => import('@/views/HelpCenterPage').then((m) => m.HelpCenterPage), { ssr: false })

export default function Page() {
  return <HelpCenterPage />
}
