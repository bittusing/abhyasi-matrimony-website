'use client'

import dynamic from 'next/dynamic'

const TermsConditionsPage = dynamic(() => import('@/views/TermsConditionsPage').then((m) => m.TermsConditionsPage), { ssr: false })

export default function Page() {
  return <TermsConditionsPage />
}
