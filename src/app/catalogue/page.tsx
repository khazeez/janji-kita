import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { PACKAGE_LIST } from '@/lib/packages';
import ThemeBrowser from '@/components/catalogue/ThemeBrowser';

export const metadata: Metadata = pageMetadata({
  title: 'Tema Undangan Digital: Adat, Islami, Modern | JanjiKita',
  description: 'Lihat semua tema undangan digital JanjiKita langsung di layar HP: adat Jawa, Minang, Bali, islami, minimalis, sampai yang bisa dimainkan. Coba gratis.',
  path: '/catalogue',
});

export default async function Catalogue({ searchParams }: { searchParams: Promise<{ gaya?: string | string[]; kelas?: string | string[] }> }) {
  const { gaya, kelas } = await searchParams;
  const tier = PACKAGE_LIST.find((p) => p.name.toLowerCase() === kelas)?.tier || '';
  const segment = typeof gaya === 'string' ? gaya : '';
  return (
    <div className='mx-auto max-w-6xl'>
      <h1 className='judul text-balance text-5xl leading-[1.05] sm:text-7xl'>Pilih yang <span className='stabilo'>kalian banget</span></h1>
      <p className='mb-10 mt-4 max-w-xl text-lg leading-relaxed text-(--redup)'>
        Tema undangan digital di sini nggak ada yang kembar. Ada yang dibuka seperti tirai panggung. Ada yang bikin tamu main gim dulu sebelum tahu alamatnya. Santai, buka saja semuanya.
      </p>
      <ThemeBrowser key={`${segment}-${tier}`} light basePath='/catalogue' initialSegment={segment} initialTier={tier} />
    </div>
  );
}
