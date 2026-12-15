'use client'

import dynamic from 'next/dynamic'

const ForgotPasswordPage = dynamic(() => import('@/views/ForgotPasswordPage').then((m) => m.ForgotPasswordPage), { ssr: false })

export default function Page() {
  return <ForgotPasswordPage />
}
