'use client'

import dynamic from 'next/dynamic'

const SocialDetailsPage = dynamic(() => import('@/views/SocialDetailsPage').then((m) => m.SocialDetailsPage), { ssr: false })

export default function Page() {
  return <SocialDetailsPage />
}
