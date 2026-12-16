import Image from 'next/image'
import Link from 'next/link'
import { SupportEmail, SupportPhone } from '@/context/SiteSettingsContext'
import { footerColumns } from '@/data/landing'

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-100 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Image src="/logo-128.png" alt="" width={44} height={44} className="h-11 w-11 rounded-xl" />
          <span className="font-display text-xl font-semibold text-brand-700">Abhyasi Matrimony</span>
        </div>
        <p className="mt-5 max-w-4xl text-sm leading-relaxed text-slate-600">
          Abhyasi Matrimony helps families find a life partner who shares their values. Create a free profile, share your
          background and preferences, and connect with screened members across India and abroad. Abhyasi Matrimony is meant
          only for users with a genuine intent to enter a matrimonial alliance and is not meant for users interested in
          dating only. The platform must not be used to post obscene material; such actions may lead to permanent deletion
          of the profile.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-4">
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-slate-900">{col.title}</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="hover:text-brand-600">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
          <span>
            Call or WhatsApp: <SupportPhone className="font-semibold text-slate-900 hover:text-brand-600" />
          </span>
          <span>
            Email: <SupportEmail className="font-semibold text-slate-900 hover:text-brand-600" />
          </span>
        </p>
        <p className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500">
          © {new Date().getFullYear()} Abhyasi Matrimony. All rights reserved. All trademarks are the property of their
          respective owners.
        </p>
      </div>
    </footer>
  )
}
