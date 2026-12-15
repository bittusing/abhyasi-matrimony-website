'use client'

import dynamic from 'next/dynamic'

const FeedbackPage = dynamic(() => import('@/views/FeedbackPage').then((m) => m.FeedbackPage), { ssr: false })

export default function Page() {
  return <FeedbackPage />
}
