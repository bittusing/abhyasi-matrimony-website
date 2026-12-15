'use client'

import dynamic from 'next/dynamic'

const EditProfileBasicPage = dynamic(() => import('@/views/EditProfileBasicPage').then((m) => m.EditProfileBasicPage), { ssr: false })

export default function Page() {
  return <EditProfileBasicPage />
}
