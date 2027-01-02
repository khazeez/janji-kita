import Link from 'next/link';
import { NAMA_TINGKAT, slugTingkat, TINGKAT } from '@/lib/tingkat';
import SectionHead from './SectionHead';
import ThemeMarquee from './ThemeMarquee';

// Jumlahnya genap supaya miring kiri-kanannya tetap berselang di sambungan
const TEMPLATE = ['Jawa', 'Kertas Pagi', 'Origami', 'Bali', 'Manga', 'Taman Sore', 'Aurora', 'Minang', 'Katolik', 'Petualangan', 'Beludru', 'Hindu', 'Samudra', 'Islami'];

export default function TemplatePilihan() {
  return (
    <section id='template' className='menyusul kertas-teduh scroll-mt-16 overflow-hidden py-16 lg:py-24'>
      <div className='mx-auto max-w-6xl px-5 sm:px-8 xl:px-0'>
        <SectionHead title={<>Bingung mulai dari mana? <span className='stabilo'>Pilih aja dulu</span></>}>Dari adat Jawa sampai gaya komik. Ada yang gratis, ada yang premium, semuanya bisa dilihat dulu sampai habis.</SectionHead>
        <nav aria-label='Paket template' className='mt-5 flex flex-wrap gap-x-7'>
          {TINGKAT.map((t) => <Link key={t} href={`/catalogue?tingkat=${slugTingkat(t)}`} className='flex min-h-11 items-center font-semibold text-pink-700 underline-offset-4 hover:underline'>{NAMA_TINGKAT[t]}</Link>)}
        </nav>
      </div>
      <ThemeMarquee themes={TEMPLATE} />
    </section>
  );
}
