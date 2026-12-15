'use client'

import dynamic from 'next/dynamic'

const ChangePasswordPage = dynamic(() => import('@/views/ChangePasswordPage').then((m) => m.ChangePasswordPage), { ssr: false })

export default function Page() {
  return <ChangePasswordPage />
}
