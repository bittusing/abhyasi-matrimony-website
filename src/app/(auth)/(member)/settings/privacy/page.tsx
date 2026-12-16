'use client'

import dynamic from 'next/dynamic'

const PrivacyPolicyPage = dynamic(() => import('@/views/PrivacyPolicyPage').then((m) => m.PrivacyPolicyPage), { ssr: false })

export default function Page() {
  return <PrivacyPolicyPage />
}
