import type { Metadata } from 'next';
import { Geist, Geist_Mono, Poppins, Merriweather } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { MODE_SCRIPT } from '@/lib/mode';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { Toaster } from 'sonner';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  preload: false,
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  preload: false,
});

const poppins = Poppins({
  variable: '--font-poppins',
  weight: ['300', '400', '500', '600', '700', '900'],
  subsets: ['latin'],
  preload: false, // halaman publik memakai huruf tulisan tangan, jadi Poppins cukup diunduh di halaman yang memakainya
});

const merriweather = Merriweather({
  variable: '--font-merriweather',
  weight: ['300', '400', '700', '900'],
  subsets: ['latin'],
  style: ['normal', 'italic'],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'JanjiKita - Buat Undangan Digital Sendiri', template: '%s | JanjiKita' },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: { icon: '/icon-96.png', apple: '/logo.png' },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='id' suppressHydrationWarning>
      <head>
        {/* Verifikasi domain di Meta Business */}
        <meta name='facebook-domain-verification' content='g2436v9ijqe7us5xuuet875gf837ko' />
        {/* Sebelum halaman digambar, supaya mode gelap tidak didahului kilatan terang */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <Script
          src='https://www.googletagmanager.com/gtag/js?id=G-TX735CEGWH'
          strategy='lazyOnload'
        />
        <Script id='google-analytics' strategy='lazyOnload'>
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            // URL check-in dan layar sapa berisi token rahasia, jangan dikirim ke Analytics
            if (!/^\\/(checkin|sapa)\\//.test(location.pathname)) {
              gtag('config', 'G-TX735CEGWH');
            }
          `}
        </Script>
      </head>

      <body
        className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} ${merriweather.variable} antialiased`}
      >
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
