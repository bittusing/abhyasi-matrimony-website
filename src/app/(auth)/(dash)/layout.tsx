import type { ReactNode } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { DashboardProtectedRoute } from '@/routes/DashboardProtectedRoute'

export default function DashLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </DashboardProtectedRoute>
  )
}
