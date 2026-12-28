import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Navbar from '@/components/layout/navbar';
import Introduction from '@/components/layout/introduction';
import Steps from '@/components/layout/Steps';
import Themes from '@/components/layout/themes';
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
        <Introduction />
        <Steps />
        <Themes />
        <FAQ />
      </main>
      <Footer />
      <WhatsAppFloating />
    </>
  );
}
