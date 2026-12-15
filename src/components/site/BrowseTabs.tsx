'use client'

import Link from 'next/link'
import { useState } from 'react'
import { browseTabs } from '@/data/landing'

export function BrowseTabs() {
  const tabs = Object.keys(browseTabs)
  const [active, setActive] = useState(tabs[0])
  return (
    <div>
      <div role="tablist" className="scrollbar-hide flex justify-start gap-2 overflow-x-auto pb-2 sm:justify-center">
        {tabs.map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={active === tab}
            onClick={() => setActive(tab)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition ${
              active === tab ? 'bg-brand-600 text-white shadow' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-brand-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      <ul className="mt-6 flex flex-wrap justify-center gap-x-1 gap-y-2 text-sm">
        {browseTabs[active].map((item) => (
          <li key={item}>
            <Link
              href="/register"
              className="rounded-full px-3 py-1.5 text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {item}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
