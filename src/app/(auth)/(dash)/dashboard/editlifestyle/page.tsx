'use client'

import dynamic from 'next/dynamic'

const EditLifestylePage = dynamic(() => import('@/views/EditLifestylePage').then((m) => m.EditLifestylePage), { ssr: false })

export default function Page() {
  return <EditLifestylePage />
}
