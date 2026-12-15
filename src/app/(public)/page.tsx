'use client'

import dynamic from 'next/dynamic'

const RootRedirect = dynamic(() => import('@/routes/RootRedirect').then((m) => m.RootRedirect), { ssr: false })

export default function Page() {
  return <RootRedirect />
}
