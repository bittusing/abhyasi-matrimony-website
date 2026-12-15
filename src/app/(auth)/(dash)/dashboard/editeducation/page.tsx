'use client'

import dynamic from 'next/dynamic'

const EditEducationPage = dynamic(() => import('@/views/EditEducationPage').then((m) => m.EditEducationPage), { ssr: false })

export default function Page() {
  return <EditEducationPage />
}
