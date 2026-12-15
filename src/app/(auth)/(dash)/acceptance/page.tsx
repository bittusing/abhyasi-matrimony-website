'use client'

import dynamic from 'next/dynamic'

const AcceptancePage = dynamic(() => import('@/views/AcceptancePage').then((m) => m.AcceptancePage), { ssr: false })

export default function Page() {
  return <AcceptancePage />
}
