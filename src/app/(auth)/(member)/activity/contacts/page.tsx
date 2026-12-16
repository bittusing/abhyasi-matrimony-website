'use client'

import dynamic from 'next/dynamic'

const ContactsPage = dynamic(() => import('@/views/ActivityListsPage').then((m) => m.ContactsPage), { ssr: false })

export default function Page() {
  return <ContactsPage />
}
