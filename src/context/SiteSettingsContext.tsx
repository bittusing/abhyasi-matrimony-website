'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { SiteSettings } from '@/lib/siteSettings'

const SiteSettingsContext = createContext<SiteSettings | null>(null)

export const SiteSettingsProvider = ({ settings, children }: { settings: SiteSettings; children: ReactNode }) => (
  <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>
)

export const useSiteSettings = () => {
  const settings = useContext(SiteSettingsContext)
  if (!settings) throw new Error('useSiteSettings must be used inside SiteSettingsProvider')
  return settings
}

type LinkProps = { className?: string }

export const SupportEmail = ({ className }: LinkProps) => {
  const { supportEmail } = useSiteSettings()
  return (
    <a className={className} href={`mailto:${supportEmail}`}>
      {/* A long address may wrap, but only before the @ */}
      {supportEmail.replace(/@.*/, '')}
      <wbr />
      {supportEmail.replace(/^[^@]*/, '')}
    </a>
  )
}

export const SupportPhone = ({ className }: LinkProps) => {
  const { supportPhone } = useSiteSettings()
  return (
    <a className={className} href={`tel:${supportPhone.replace(/[^\d+]/g, '')}`}>
      {supportPhone}
    </a>
  )
}
