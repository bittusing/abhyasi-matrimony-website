'use client'

import { useSyncExternalStore, type ReactNode } from 'react'

const noChanges = () => () => undefined

/**
 * Shows its content only in the browser: the pages read the browser's storage while they render.
 * Pages used to be loaded with `dynamic(..., { ssr: false })` for this, but React holds back content that was
 * loaded that way for about 300 ms, which every page change paid.
 */
export const ClientOnly = ({ children }: { children: ReactNode }) =>
  useSyncExternalStore(
    noChanges,
    () => true,
    () => false,
  )
    ? children
    : null
