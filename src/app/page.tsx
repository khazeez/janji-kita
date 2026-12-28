import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Navbar from '@/components/layout/navbar';
import Hero from '@/components/landing/Hero';
import GuestStory from '@/components/landing/GuestStory';
import Portions from '@/components/landing/Portions';
import ThemeWall from '@/components/landing/ThemeWall';
import Price from '@/components/landing/Price';
import FAQ from '@/components/layout/faq';
import Footer from '@/components/layout/footer';
import WhatsAppFloating from '@/components/WhatsAppFloating';

export default function Home() {
  return (
    <>
      <Analytics />
      <SpeedInsights />
      <Navbar />
      <main>
        <Hero />
        <GuestStory />
        <Portions />
        <ThemeWall />
        <Price />
        <FAQ />
      </main>
      <Footer />
      <WhatsAppFloating />
    </>
  );
}
