'use client'

import { PrivacyPolicyPage } from './PrivacyPolicyPage'
import { TermsConditionsPage } from './TermsConditionsPage'

/** The text built into the site, shown only while the backend cannot be reached. */
export const LegalFallback = ({ pageKey }: { pageKey: 'privacy' | 'terms' }) =>
  pageKey === 'privacy' ? <PrivacyPolicyPage /> : <TermsConditionsPage />
