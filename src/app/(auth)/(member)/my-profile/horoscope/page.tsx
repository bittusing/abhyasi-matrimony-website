'use client'

import dynamic from 'next/dynamic'

const EditHoroscopePage = dynamic(() => import('@/views/EditHoroscopePage').then((m) => m.EditHoroscopePage), { ssr: false })

export default function Page() {
  return <EditHoroscopePage />
}
