'use client'

import dynamic from 'next/dynamic'

const CareerDetailsPage = dynamic(() => import('@/views/CareerDetailsPage').then((m) => m.CareerDetailsPage), { ssr: false })

export default function Page() {
  return <CareerDetailsPage />
}
