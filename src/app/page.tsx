import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import JsonLd from '@/components/seo/JsonLd';
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { siteFont } from '@/lib/siteFont';
import Navbar from '@/components/layout/navbar';
import Hero from '@/components/landing/Hero';
import Story from '@/components/landing/Story';
import HowItWorks from '@/components/landing/HowItWorks';
import Closing from '@/components/landing/Closing';
import ThemeWall from '@/components/landing/ThemeWall';
import Price from '@/components/landing/Price';
import FAQ from '@/components/layout/faq';
import Footer from '@/components/layout/footer';
import { PACKAGE_LIST, PACKAGES } from '@/lib/packages';
import WhatsAppFloating from '@/components/WhatsAppFloating';

export const metadata: Metadata = pageMetadata({
  title: 'Undangan Digital dengan RSVP & Check-in QR | JanjiKita',
  description: SITE_DESCRIPTION,
  path: '/',
});

const ABOUT_SITE = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE_URL}/#organisasi`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/logo.png`, sameAs: ['https://instagram.com/janjikita.art'] },
    { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL, inLanguage: 'id-ID', publisher: { '@id': `${SITE_URL}/#organisasi` } },
    {
      '@type': 'Service', name: 'Undangan digital', serviceType: 'Undangan digital dan buku tamu QR', description: SITE_DESCRIPTION, areaServed: 'ID',
      provider: { '@id': `${SITE_URL}/#organisasi` },
      offers: { '@type': 'AggregateOffer', lowPrice: PACKAGES.silver.price, highPrice: PACKAGES.platinum.price, offerCount: PACKAGE_LIST.length, priceCurrency: 'IDR', url: `${SITE_URL}/#harga` },
    },
  ],
};

export default function Home() {
  return (
    <div className={siteFont}>
      <JsonLd data={ABOUT_SITE} />
      {process.env.VERCEL && <><Analytics /><SpeedInsights /></>}
      <Navbar />
      <main>
        <Hero />
        {/* Kebingungan calon pengantin dulu, lalu jalan keluarnya: pilih tema, bikin, tanya, bayar, mulai */}
        <Story />
        <ThemeWall />
        <HowItWorks />
        <FAQ />
        <Price />
        <Closing />
      </main>
      <Footer />
      <WhatsAppFloating />
    </div>
  );
}
