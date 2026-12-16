'use client'

import dynamic from 'next/dynamic'

const DeleteProfilePage = dynamic(() => import('@/views/DeleteProfilePage').then((m) => m.DeleteProfilePage), { ssr: false })

export default function Page() {
  return <DeleteProfilePage />
}
