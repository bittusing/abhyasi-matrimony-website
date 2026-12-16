'use client'

import dynamic from 'next/dynamic'

const DeclinedByThemPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.DeclinedByThemPage), { ssr: false })

export default function Page() {
  return <DeclinedByThemPage />
}
