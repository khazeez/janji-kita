import type { Metadata } from 'next';
import { Geist, Geist_Mono, Poppins, Merriweather } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { MODE_SCRIPT } from '@/lib/mode';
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
});

const merriweather = Merriweather({
  variable: '--font-merriweather',
  weight: ['300', '400', '700', '900'],
  subsets: ['latin'],
  style: ['normal', 'italic'],
  preload: false,
});

export const metadata: Metadata = {
  title: 'JanjiKita - Undangan Digital & Manajemen Tamu',
  description: 'Kirim undangan, pantau konfirmasi hadir, dan scan QR tamu di hari H. Semua di satu tempat.',
  icons: {
    icon: '/icon-96.png',
  },
  openGraph: {
    title: 'JanjiKita - Undangan Digital & Manajemen Tamu',
    description: 'Kirim undangan, pantau konfirmasi hadir, dan scan QR tamu di hari H. Semua di satu tempat.',
    url: 'https://janjikita.art',
    siteName: 'JanjiKita',
    images: [
      {
        url: 'https://janjikita.art/wedding3.jpg',
        width: 1200,
        height: 630,
        alt: 'Undangan digital JanjiKita',
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Janjikita Art',
    description: 'Kirim undangan, pantau konfirmasi hadir, dan scan QR tamu di hari H. Semua di satu tempat.',
    images: ['https://janjikita.art/wedding3.jpg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='id' suppressHydrationWarning>
      <head>
        {/* Sebelum halaman digambar, supaya mode gelap tidak didahului kilatan terang */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
        <Script
          src='https://www.googletagmanager.com/gtag/js?id=G-TX735CEGWH'
          strategy='afterInteractive'
        />
        <Script id='google-analytics' strategy='afterInteractive'>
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
