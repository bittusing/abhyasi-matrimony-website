'use client'

import dynamic from 'next/dynamic'

const PartnerPreferencesPage = dynamic(() => import('@/views/PartnerPreferencesPage').then((m) => m.PartnerPreferencesPage), { ssr: false })

export default function Page() {
  return <PartnerPreferencesPage />
}
