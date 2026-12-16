'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

/** Signed-in members never need the marketing page: send them to their dashboard. */
export function AuthRedirect() {
  const router = useRouter()
  useEffect(() => {
    if (window.localStorage.getItem('abhyasi-token')) router.replace('/matches')
  }, [router])
  return null
}
