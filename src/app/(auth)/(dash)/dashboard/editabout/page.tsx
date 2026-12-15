'use client'

import dynamic from 'next/dynamic'

const EditAboutPage = dynamic(() => import('@/views/EditAboutPage').then((m) => m.EditAboutPage), { ssr: false })

export default function Page() {
  return <EditAboutPage />
}
