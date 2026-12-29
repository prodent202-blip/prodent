import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Manrope } from 'next/font/google'
import './globals.css'
import { siteConfig } from '@/lib/site-config'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} | Quality dental & surgical instruments in Mauritius`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    'dental instruments Mauritius',
    'surgical instruments',
    'dental materials',
    'dental supplies Mauritius',
    'Prodent',
    'dental distributor Mauritius',
  ],
  generator: 'v0.app',
  icons: {
    icon: '/prodent-mark-icon.svg',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#ffffff',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark bg-background ${inter.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `var isAdmin = location.pathname.startsWith('/admin'); var savedTheme = null; if (!isAdmin) { try { savedTheme = localStorage.getItem('prodent-theme'); } catch (_) {} } var theme = savedTheme === 'light' ? 'light' : 'dark'; document.documentElement.classList.toggle('dark', !isAdmin && theme === 'dark'); document.documentElement.classList.toggle('light', isAdmin || theme === 'light');` }} />
      </head>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
