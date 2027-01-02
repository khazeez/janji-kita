import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { dariSlug } from '@/lib/tingkat';
import ThemeBrowser from '@/components/catalogue/ThemeBrowser';

export const metadata: Metadata = pageMetadata({
  title: 'Template Undangan Digital: Adat, Islami, Modern | JanjiKita',
  description: 'Jelajahi template undangan digital JanjiKita: adat Jawa, Minang, Bali, islami, minimalis, dan lainnya. Susun sendiri, mulai dari template gratis.',
  path: '/catalogue',
});

export default async function Catalogue({ searchParams }: { searchParams: Promise<{ gaya?: string | string[]; tingkat?: string | string[] }> }) {
  const { gaya, tingkat } = await searchParams;
  const tier = dariSlug(tingkat);
  const segment = typeof gaya === 'string' ? gaya : '';
  return (
    <div className='mx-auto max-w-6xl'>
      <h1 className='judul text-balance text-4xl leading-tight sm:text-5xl'>Template undangan</h1>
      <p className='mb-8 mt-3 max-w-xl text-lg leading-relaxed text-(--redup)'>Lihat contohnya sampai habis, lalu susun dengan isi dan gayamu sendiri.</p>
      <ThemeBrowser key={`${segment}-${tier}`} basePath='/catalogue' initialSegment={segment} initialTier={tier} />
    </div>
  );
}
