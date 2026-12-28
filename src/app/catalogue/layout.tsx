import type { Metadata } from 'next';
import { siteFont } from '@/lib/siteFont';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';

export const metadata: Metadata = {
  title: 'Tema undangan digital - JanjiKita',
  description: 'Lihat tema undangan JanjiKita langsung di layar HP, lalu isi dengan data acaramu. Gratis dibuat, bayar saat siap dibagikan.',
};

export default function CatalogueLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${siteFont} bg-white text-[#2a0b26]`}>
      <Navbar />
      <main className='min-h-dvh px-5 pb-16 pt-24 sm:px-8 lg:pt-28'>{children}</main>
      <Footer />
    </div>
  );
}
