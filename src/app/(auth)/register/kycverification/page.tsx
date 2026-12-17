import { redirect } from 'next/navigation'

// Aadhaar/PAN verification is switched off for now, so this step goes straight on to SRCM.
// To bring it back, restore the lines below and remove the redirect.
//
// 'use client'
// import dynamic from 'next/dynamic'
// const KYCVerificationPage = dynamic(() => import('@/views/KYCVerificationPage').then((m) => m.KYCVerificationPage), { ssr: false })
// export default function Page() {
//   return <KYCVerificationPage />
// }

export default function Page() {
  redirect('/register/srcmdetails')
}
