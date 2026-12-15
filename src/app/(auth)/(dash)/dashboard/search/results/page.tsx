'use client'

import dynamic from 'next/dynamic'

const SearchResultsPage = dynamic(() => import('@/views/SearchResultsPage').then((m) => m.SearchResultsPage), { ssr: false })

export default function Page() {
  return <SearchResultsPage />
}
