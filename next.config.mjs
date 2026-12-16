/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  devIndicators: false,
  // Lint runs separately via `npm run lint`; legacy code has many warnings.
  eslint: { ignoreDuringBuilds: true },
  // Addresses used before the member area was redesigned.
  redirects: async () => [
    { source: '/dashboard/:path*', destination: '/matches', permanent: false },
    { source: '/search/results', destination: '/matches', permanent: false },
  ],
}

export default nextConfig
