'use client'

import dynamic from 'next/dynamic'

const EditContactPage = dynamic(() => import('@/views/EditContactPage').then((m) => m.EditContactPage), { ssr: false })

export default function Page() {
  return <EditContactPage />
}
