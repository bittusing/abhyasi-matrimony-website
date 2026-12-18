'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { SiteSettings } from '@/lib/siteSettings'
import { apiBaseUrl } from '@/lib/backendUrl'

const SiteSettingsContext = createContext<SiteSettings | null>(null)

export const SiteSettingsProvider = ({ settings, children }: { settings: SiteSettings; children: ReactNode }) => (
  <SiteSettingsContext.Provider value={settings}>{children}</SiteSettingsContext.Provider>
)

export const useSiteSettings = () => {
  const settings = useContext(SiteSettingsContext)
  if (!settings) throw new Error('useSiteSettings must be used inside SiteSettingsProvider')
  return settings
}

/**
 * Whether members can choose a caste in their partner preference. The site-wide value can be a minute old,
 * so the form asks the server again: an admin's switch shows at once.
 */
export const useCastePreference = () => {
  const { castePreference } = useSiteSettings()
  const [fresh, setFresh] = useState<boolean | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    fetch(`${apiBaseUrl}/settings`, { cache: 'no-store', signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (body?.data) setFresh(body.data.castePreference !== false)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  return fresh ?? castePreference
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
