import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import localFont from 'next/font/local'
import { getPageData } from '../../lib/getData'
import './styles.css'

const sans = localFont({
  src: '../../../node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-fallback',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#171A1C',
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPageData()
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const title = settings.metaTitle || 'Real Estate Websites, CRM & Apps | Dcastalia'
  const description = settings.metaDescription || undefined
  return {
    metadataBase: new URL(base),
    title,
    description,
    // The page's own address, unless the admin names another main address.
    alternates: { canonical: settings.canonicalUrl || '/' },
    icons: { icon: '/brand/dcastalia-icon.svg' },
    openGraph: {
      type: 'website',
      siteName: 'Dcastalia',
      title,
      description,
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
