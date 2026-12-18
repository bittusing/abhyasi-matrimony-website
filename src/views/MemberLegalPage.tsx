import { useEffect, useState } from 'react'
import { apiBaseUrl } from '@/lib/backendUrl'
import type { LegalPage } from '@/lib/siteSettings'
import { LegalFallback } from './LegalFallback'
import { LegalPageView } from './LegalPageView'

/** The same policy pages inside the member area, loaded in the browser. */
export const MemberLegalPage = ({ pageKey }: { pageKey: LegalPage['key'] }) => {
  const [page, setPage] = useState<LegalPage | null | 'failed'>(null)

  useEffect(() => {
    let live = true
    fetch(`${apiBaseUrl}/settings/legal/${pageKey}`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((answer: { data: LegalPage }) => live && setPage(answer.data))
      .catch(() => live && setPage('failed'))
    return () => {
      live = false
    }
  }, [pageKey])

  if (page === 'failed') return <LegalFallback pageKey={pageKey} />
  if (!page)
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-24 animate-pulse rounded-2xl bg-white" />
        <div className="h-96 animate-pulse rounded-2xl bg-white" />
      </div>
    )
  return <LegalPageView page={page} />
}
