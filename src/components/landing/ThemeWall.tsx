import Link from 'next/link';
import SectionHead from './SectionHead';
import ThemeMarquee from './ThemeMarquee';

// Jumlahnya genap supaya miring kiri-kanannya tetap berselang di sambungan
const THEMES = ['Jawa', 'Pecel Lele', 'Origami', 'Bali', 'Manga', 'Pahlawan', 'Aurora', 'Minang', 'Katolik', 'Petualangan', 'Beludru', 'Hindu', 'Samudra', 'Islami'];

const STYLES = [['adat', 'Adat'], ['elegant', 'Elegan'], ['minimalis', 'Minimalis'], ['modern', 'Modern'], ['rustic', 'Kertas & kriya']];

export default function ThemeWall() {
  return (
    <section className='menyusul kertas-polos overflow-hidden py-16 lg:py-24'>
      <div className='mx-auto max-w-6xl px-5 sm:px-8 xl:px-0'>
        <SectionHead title={<>Ceritanya beda, <span className='stabilo'>undangannya juga dong</span></>}>
          Ada yang jadian di pentas wayang, ada yang gara-gara pinjam komik. Pilih yang begitu dilihat langsung terasa, “ini kita banget.”
        </SectionHead>
      </div>
      <nav aria-label='Gaya tema' className='scrollbar-hide mx-auto mt-6 flex max-w-6xl gap-2 overflow-x-auto px-5 py-1 sm:px-8 xl:px-0'>
        {STYLES.map(([segment, label]) => (
          <Link key={segment} href={`/catalogue?gaya=${segment}`} className='flex min-h-11 flex-shrink-0 items-center coret bg-(--lembar) px-4 text-sm font-medium transition-transform hover:-rotate-2'>
            {label}
          </Link>
        ))}
      </nav>
      <ThemeMarquee themes={THEMES} />
    </section>
  );
}
