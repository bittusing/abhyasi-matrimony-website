'use client'

import { Suspense, type ReactNode } from 'react'
import { GlobalToastContainer } from '@/components/common/GlobalToastContainer'
import { SiteSettingsProvider } from '@/context/SiteSettingsContext'
import type { SiteSettings } from '@/lib/siteSettings'
import { ThemeProvider } from '@/theme/ThemeProvider'

export function Providers({ settings, children }: { settings: SiteSettings; children: ReactNode }) {
  return (
    <ThemeProvider>
      <GlobalToastContainer />
      <SiteSettingsProvider settings={settings}>
        <Suspense fallback={null}>{children}</Suspense>
      </SiteSettingsProvider>
    </ThemeProvider>
  )
}
