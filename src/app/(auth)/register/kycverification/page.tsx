'use client'

import dynamic from 'next/dynamic'

const KYCVerificationPage = dynamic(() => import('@/views/KYCVerificationPage').then((m) => m.KYCVerificationPage), { ssr: false })

export default function Page() {
  return <KYCVerificationPage />
}
