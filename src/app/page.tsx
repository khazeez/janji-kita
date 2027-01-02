import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata } from 'next';
import JsonLd from '@/components/seo/JsonLd';
import { pageMetadata, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { siteFont } from '@/lib/siteFont';
import Navbar from '@/components/layout/navbar';
import Hero from '@/components/landing/Hero';
import HowItWorks from '@/components/landing/HowItWorks';
import Studio from '@/components/landing/Studio';
import TemplatePilihan from '@/components/landing/TemplatePilihan';
import GerakBeranda from '@/components/landing/GerakBeranda';
import Features from '@/components/landing/Features';
import Price from '@/components/landing/Price';
import Closing from '@/components/landing/Closing';
import FAQ from '@/components/layout/faq';
import Footer from '@/components/layout/footer';
import WhatsAppFloating from '@/components/WhatsAppFloating';
import { getPublicProducts } from '@/lib/products';

export const revalidate = 600;
export const metadata: Metadata = pageMetadata({ title: 'Buat Undangan Digital Sendiri, Bebas Desain | JanjiKita', description: SITE_DESCRIPTION, path: '/' });

export default async function Home() {
  const harga = ((await getPublicProducts()) || []).map((p) => Number(p.promoPriceNoPhoto)).filter((n) => n > 0);
  const tentang = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': `${SITE_URL}/#organisasi`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/logo.png`, sameAs: ['https://instagram.com/janjikita.art'] },
      { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL, inLanguage: 'id-ID', publisher: { '@id': `${SITE_URL}/#organisasi` } },
      {
        '@type': 'WebApplication', name: SITE_NAME, url: SITE_URL, applicationCategory: 'DesignApplication', operatingSystem: 'Web', description: SITE_DESCRIPTION, inLanguage: 'id-ID',
        provider: { '@id': `${SITE_URL}/#organisasi` },
        offers: { '@type': 'AggregateOffer', lowPrice: 0, ...(harga.length && { highPrice: Math.max(...harga) }), priceCurrency: 'IDR', url: `${SITE_URL}/#harga` },
      },
    ],
  };
  return (
    <div className={siteFont}>
      <JsonLd data={tentang} />
      {process.env.VERCEL && <><Analytics /><SpeedInsights /></>}
      <Navbar />
      <main><GerakBeranda>
        <Hero />
        <HowItWorks />
        <Studio />
        <TemplatePilihan />
        <Price />
        <Features />
        <FAQ />
        <Closing />
      </GerakBeranda></main>
      <Footer />
      <WhatsAppFloating />
    </div>
  );
}
