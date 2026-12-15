'use client'

import dynamic from 'next/dynamic'

const PartnerPreferenceEditPage = dynamic(() => import('@/views/PartnerPreferenceEditPage').then((m) => m.PartnerPreferenceEditPage), { ssr: false })

export default function Page() {
  return <PartnerPreferenceEditPage />
}
