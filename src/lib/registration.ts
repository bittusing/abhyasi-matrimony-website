/** Where each saved registration step (`screenName`) continues. `dashboard` means registration is complete. */
export const registrationRoutes: Record<string, string> = {
  personaldetails: '/register/personaldetails',
  careerdetails: '/register/careerdetails',
  socialdetails: '/register/socialdetails',
  // Aadhaar/PAN verification is switched off for now; was '/register/kycverification'.
  kycverification: '/register/srcmdetails',
  srcmdetails: '/register/srcmdetails',
  familydetails: '/register/familydetails',
  partnerpreferences: '/register/partnerpreferences',
  aboutyou: '/register/aboutyou',
  underverification: '/under-verification',
  dashboard: '/matches',
}
