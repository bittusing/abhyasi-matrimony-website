export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=digi.coder.connectingheart'

export const browseNav = [
  { label: 'Mother Tongue', href: '/register' },
  { label: 'Religion', href: '/register' },
  { label: 'City', href: '/register' },
  { label: 'Occupation', href: '/register' },
  { label: 'Education', href: '/register' },
]

export const highlights = [
  {
    title: '100% screened profiles',
    text: 'Search by location, community, profession and more across profiles that are reviewed before they go live.',
    icon: 'shield',
  },
  {
    title: 'Control over your privacy',
    text: 'Your contact details and photos stay protected. You decide who can reach you and when.',
    icon: 'lock',
  },
  {
    title: 'Values-first matching',
    text: 'Share your family background, lifestyle and spiritual outlook so matches reflect what matters to you.',
    icon: 'heart',
  },
] as const

export const steps = [
  { n: '01', title: 'Define your partner preferences', text: 'Tell us about age, community, education and lifestyle.' },
  { n: '02', title: 'Browse matching profiles', text: 'See daily recommendations and search with detailed filters.' },
  { n: '03', title: 'Send interest and connect', text: 'Shortlist, send interest and chat once both sides are comfortable.' },
] as const

export const plans = {
  free: ['Browse profiles', 'Shortlist & send interest'],
  freeLocked: ['More matches daily', 'Advanced search', 'View contact details'],
  paid: [
    'Browse profiles',
    'Shortlist & send interest',
    'Message & chat with members',
    'More matches every day',
    'Unlock advanced search',
    'View contact details',
  ],
} as const

export const browseTabs: Record<string, string[]> = {
  'Mother Tongue': [
    'Hindi', 'Bengali', 'Gujarati', 'Kannada', 'Malayalam', 'Marathi', 'Odia', 'Punjabi',
    'Rajasthani', 'Tamil', 'Telugu', 'Assamese', 'Bihari', 'Haryanvi', 'Konkani', 'Kashmiri',
  ],
  Religion: ['Hindu', 'Muslim', 'Sikh', 'Christian', 'Jain', 'Buddhist', 'Parsi', 'Spiritual'],
  City: [
    'Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad',
    'Jaipur', 'Lucknow', 'Chandigarh', 'Indore', 'Patna', 'Bhopal', 'Nagpur', 'Surat',
  ],
  Occupation: ['Engineer', 'Doctor', 'Teacher', 'Business', 'Software', 'Government', 'CA / Finance', 'Designer'],
  State: [
    'Uttar Pradesh', 'Maharashtra', 'Gujarat', 'Rajasthan', 'Madhya Pradesh', 'Bihar', 'Karnataka',
    'Tamil Nadu', 'West Bengal', 'Punjab', 'Haryana', 'Kerala',
  ],
}

export const footerColumns = [
  { title: 'Explore', links: [['Home', '/'], ['Register free', '/register'], ['Login', '/login']] },
  { title: 'Services', links: [['Membership plans', '/register'], ['Download the app', '#app']] },
  { title: 'Help', links: [['Help centre', '/help'], ['Contact us', '/help']] },
  {
    title: 'Legal',
    links: [['Terms of use', '/terms-conditions'], ['Privacy policy', '/privacy-policy'], ['Policies & safety', '/policy']],
  },
] as const
