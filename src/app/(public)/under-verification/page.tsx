'use client'

import dynamic from 'next/dynamic'

const VerificationPendingPage = dynamic(() => import('@/views/VerificationPendingPage').then((m) => m.VerificationPendingPage), { ssr: false })

export default function Page() {
  return <VerificationPendingPage />
}
