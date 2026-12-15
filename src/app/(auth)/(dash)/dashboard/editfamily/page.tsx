'use client'

import dynamic from 'next/dynamic'

const EditFamilyPage = dynamic(() => import('@/views/EditFamilyPage').then((m) => m.EditFamilyPage), { ssr: false })

export default function Page() {
  return <EditFamilyPage />
}
