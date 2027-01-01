import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { LocaleProvider } from '@/components/locale-provider'
import { AuthProvider } from '@/context/auth-context'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

// Pin the original Google Fonts variable subsets so releases never depend
// on the format of Google's stylesheet URLs. License in public/fonts/OFL.txt.
const notoKufiArabic = localFont({
  src: './fonts/noto-kufi-arabic.woff2',
  weight: '500 800',
  variable: '--noto-kufi-ar',
  adjustFontFallback: false,
})

const notoKufiLatin = localFont({
  src: './fonts/noto-kufi-latin.woff2',
  weight: '500 800',
  variable: '--noto-kufi-latin',
})

const notoSansArabic = localFont({
  src: './fonts/noto-sans-arabic.woff2',
  weight: '400 700',
  variable: '--noto-sans-ar',
  adjustFontFallback: false,
})

const notoSansLatin = localFont({
  src: './fonts/noto-sans-latin.woff2',
  weight: '400 700',
  variable: '--noto-sans-latin',
})

export const metadata: Metadata = {
  title: 'مؤسسة قدس للإغاثة | معاً من أجل غزة',
  description:
    'مؤسسة خيرية تعمل على تقديم الإغاثة والدعم للمحتاجين في فلسطين، من خلال مشاريع المياه والغذاء والإيواء وكفالة الأيتام.',
  generator: 'mohamed-saad',
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

import { Toaster } from 'sonner'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      suppressHydrationWarning
      className={`bg-background ${notoKufiArabic.variable} ${notoKufiLatin.variable} ${notoSansArabic.variable} ${notoSansLatin.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <LocaleProvider>
          <AuthProvider>
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main className="min-w-0 flex-1">{children}</main>
              <SiteFooter />
            </div>
            <Toaster position="top-right" richColors closeButton />
          </AuthProvider>
        </LocaleProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
