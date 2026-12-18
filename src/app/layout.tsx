import type { Metadata, Viewport } from 'next'
import { Inter, Outfit, Playfair_Display } from 'next/font/google'
import type { ReactNode } from 'react'
import { getSiteSettings } from '@/lib/siteSettings'
import { Providers } from './providers'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' })
// The wordmark font, as in the app
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-playfair' })

export const metadata: Metadata = {
  title: { default: 'Abhyasi Matrimony', template: '%s | Abhyasi Matrimony' },
  description: 'Abhyasi Matrimony - where values connect, lives blossom.',
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings()
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} ${playfair.variable}`}>
      <body>
        <Providers settings={settings}>{children}</Providers>
      </body>
    </html>
  )
}
