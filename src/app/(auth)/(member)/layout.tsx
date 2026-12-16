import type { ReactNode } from 'react'
import { MemberLayout } from '@/components/layout/MemberLayout'
import { MemberProvider } from '@/context/MemberContext'

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <MemberProvider>
      <MemberLayout>{children}</MemberLayout>
    </MemberProvider>
  )
}
