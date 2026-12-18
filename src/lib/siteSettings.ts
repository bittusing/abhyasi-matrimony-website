import type { MembershipPlan } from '@/types/membership'
import { apiBaseUrl } from './backendUrl'

/** `castePreference`: whether members can choose a caste in their partner preference (an admin switch). */
export type SiteSettings = { supportEmail: string; supportPhone: string; castePreference: boolean }

/** Used only while the backend cannot be reached. The admin panel holds the real values. */
const fallback: SiteSettings = {
  supportEmail: 'abhyasihelpdesk@gmail.com',
  supportPhone: '+91-7348447815',
  castePreference: true,
}

/** Reads something the admin panel can change. A change shows on the site within a minute. */
async function load<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    })
    return response.ok ? ((await response.json()) as { data: T }).data : null
  } catch {
    return null
  }
}

/** Support contact and site switches for the whole site */
export async function getSiteSettings(): Promise<SiteSettings> {
  const saved = await load<Partial<SiteSettings>>('/settings')
  return {
    supportEmail: saved?.supportEmail || fallback.supportEmail,
    supportPhone: saved?.supportPhone || fallback.supportPhone,
    castePreference: saved?.castePreference !== false,
  }
}

/** Plans on sale in India. Empty when the backend cannot be reached. */
export const getPublicPlans = async () => (await load<MembershipPlan[]>('/settings/plans')) ?? []

export type LegalPage = { key: 'privacy' | 'terms'; title: string; content: string; updatedAt: string | null }

/** Privacy Policy or Terms as the admin panel has them. Null when the backend cannot be reached. */
export const getLegalPage = (key: LegalPage['key']) => load<LegalPage>(`/settings/legal/${key}`)
