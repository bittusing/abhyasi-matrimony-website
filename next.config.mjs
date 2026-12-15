/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Lint runs separately via `npm run lint`; legacy code has many warnings.
  eslint: { ignoreDuringBuilds: true },
}

export default nextConfig
