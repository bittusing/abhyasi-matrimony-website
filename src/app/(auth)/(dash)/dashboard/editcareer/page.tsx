'use client'

import dynamic from 'next/dynamic'

const EditCareerPage = dynamic(() => import('@/views/EditCareerPage').then((m) => m.EditCareerPage), { ssr: false })

export default function Page() {
  return <EditCareerPage />
}
