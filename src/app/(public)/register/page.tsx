'use client'

import dynamic from 'next/dynamic'

const RegisterPage = dynamic(() => import('@/views/RegisterPage').then((m) => m.RegisterPage), { ssr: false })

export default function Page() {
  return <RegisterPage />
}
