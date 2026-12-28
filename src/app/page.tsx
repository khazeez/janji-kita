import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { siteFont } from '@/lib/siteFont';
import Navbar from '@/components/layout/navbar';
import Hero from '@/components/landing/Hero';
import Story from '@/components/landing/Story';
import Guests from '@/components/landing/Guests';
import ThemeWall from '@/components/landing/ThemeWall';
import Price from '@/components/landing/Price';
import FAQ from '@/components/layout/faq';
import Footer from '@/components/layout/footer';
import WhatsAppFloating from '@/components/WhatsAppFloating';

export default function Home() {
  return (
    <div className={`${siteFont} bg-white`}>
      <Analytics />
      <SpeedInsights />
      <Navbar />
      <main>
        <Hero />
        <Story />
        <ThemeWall />
        <Guests />
        <Price />
        <FAQ />
      </main>
      <Footer />
      <WhatsAppFloating />
    </div>
  );
}
