'use client'

import { Bars3Icon, ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { browseNav } from '@/data/landing'

export function SiteHeader() {
  const [menu, setMenu] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Abhyasi Matrimony home">
            <Image src="/logo-128.png" alt="" width={40} height={40} className="h-10 w-10 rounded-xl" priority />
            <span className="font-display text-lg font-semibold leading-none text-brand-700">
              Abhyasi <span className="text-accent-600">Matrimony</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
            <div className="group relative">
              <button className="flex items-center gap-1 py-5 hover:text-brand-600">
                Browse Profiles By <ChevronDownIcon className="h-4 w-4" />
              </button>
              <div className="invisible absolute left-0 top-full w-52 rounded-2xl bg-white p-2 opacity-0 shadow-floating ring-1 ring-slate-100 transition group-hover:visible group-hover:opacity-100">
                {browseNav.map((item) => (
                  <Link key={item.label} href={item.href} className="block rounded-xl px-3 py-2 hover:bg-brand-50 hover:text-brand-700">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <Link href="/help" className="hover:text-brand-600">Help</Link>
          </nav>
        </div>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:text-brand-600">Login</Link>
          <Link href="/register" className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700">
            Register for Free
          </Link>
        </div>
        <button className="rounded-lg p-2 text-slate-700 md:hidden" aria-label="Menu" onClick={() => setMenu((v) => !v)}>
          {menu ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
        </button>
      </div>
      {menu && (
        <div className="border-t border-slate-100 bg-white px-4 pb-4 pt-2 md:hidden">
          {browseNav.map((item) => (
            <Link key={item.label} href={item.href} onClick={() => setMenu(false)} className="block py-2 text-sm text-slate-700">
              Browse by {item.label}
            </Link>
          ))}
          <Link href="/help" onClick={() => setMenu(false)} className="block py-2 text-sm text-slate-700">Help</Link>
          <div className="mt-3 flex gap-3">
            <Link href="/login" className="flex-1 rounded-full border border-slate-200 py-2 text-center text-sm font-semibold">Login</Link>
            <Link href="/register" className="flex-1 rounded-full bg-brand-600 py-2 text-center text-sm font-semibold text-white">Register Free</Link>
          </div>
        </div>
      )}
    </header>
  )
}
