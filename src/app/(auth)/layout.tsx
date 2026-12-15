import type { ReactNode } from 'react'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>
}
