'use client'

import dynamic from 'next/dynamic'

const AboutYouPage = dynamic(() => import('@/views/AboutYouPage').then((m) => m.AboutYouPage), { ssr: false })

export default function Page() {
  return <AboutYouPage />
}
