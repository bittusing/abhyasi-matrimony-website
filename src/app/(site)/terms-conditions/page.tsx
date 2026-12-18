import type { Metadata } from 'next'
import { getLegalPage } from '@/lib/siteSettings'
import { LegalFallback } from '@/views/LegalFallback'
import { LegalPageView } from '@/views/LegalPageView'

export const metadata: Metadata = { title: 'Terms & Conditions' }
// The text is written in the admin panel; a change shows here within a minute.
export const revalidate = 60

export default async function Page() {
  const page = await getLegalPage('terms')
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14">
      {page ? <LegalPageView page={page} /> : <LegalFallback pageKey="terms" />}
    </div>
  )
}
