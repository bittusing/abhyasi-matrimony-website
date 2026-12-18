import type { LegalPage } from '@/lib/siteSettings'
import { Markdown } from '../components/common/Markdown'

const updated = (date: string | null) =>
  date ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : null

/** A policy page written in the admin panel. */
export const LegalPageView = ({ page }: { page: LegalPage }) => (
  <section className="space-y-6">
    <header className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <h1 className="font-display text-3xl font-semibold text-slate-900">{page.title}</h1>
      {updated(page.updatedAt) && <p className="mt-2 text-sm text-slate-500">Last updated {updated(page.updatedAt)}</p>}
    </header>
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <Markdown source={page.content} />
    </article>
  </section>
)
