'use client'

import { Suspense, type ReactNode } from 'react'
import { GlobalToastContainer } from '@/components/common/GlobalToastContainer'
import { ThemeProvider } from '@/theme/ThemeProvider'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <GlobalToastContainer />
      <Suspense fallback={null}>{children}</Suspense>
    </ThemeProvider>
  )
}
