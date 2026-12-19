/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  devIndicators: false,
  // Lint runs separately via `npm run lint`; legacy code has many warnings.
  eslint: { ignoreDuringBuilds: true },
  // Addresses used before the member area was redesigned.
  // Android App Links: the app opens website links only when this file is served as JSON.
  headers: async () => [
    { source: '/.well-known/assetlinks.json', headers: [{ key: 'Content-Type', value: 'application/json' }] },
  ],
  redirects: async () => [
    { source: '/dashboard/:path*', destination: '/matches', permanent: false },
    { source: '/search/results', destination: '/matches', permanent: false },
    // The app's "Account & Settings" link; the website has no page of its own for it.
    { source: '/settings', destination: '/my-profile', permanent: false },
  ],
}

export default nextConfig
