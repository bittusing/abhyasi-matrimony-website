import type { MembershipPlan } from '@/types/membership'
import { apiBaseUrl } from './backendUrl'

export type SiteSettings = { supportEmail: string; supportPhone: string }

/** Used only while the backend cannot be reached. The admin panel holds the real values. */
const fallback: SiteSettings = {
  supportEmail: 'connectinghearts.helpdesk@gmail.com',
  supportPhone: '+91-9450312512',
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

/** Support contact for the whole site */
export async function getSiteSettings(): Promise<SiteSettings> {
  const saved = await load<Partial<SiteSettings>>('/settings')
  return {
    supportEmail: saved?.supportEmail || fallback.supportEmail,
    supportPhone: saved?.supportPhone || fallback.supportPhone,
  }
}

/** Plans on sale in India. Empty when the backend cannot be reached. */
export const getPublicPlans = async () => (await load<MembershipPlan[]>('/settings/plans')) ?? []
