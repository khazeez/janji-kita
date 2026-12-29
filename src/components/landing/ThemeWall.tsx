import Link from 'next/link';
import ThemeMarquee from './ThemeMarquee';

// Jumlahnya genap supaya miring kiri-kanannya tetap berselang di sambungan
const THEMES = ['Jawa', 'Origami', 'Bali', 'Manga', 'Pahlawan', 'Aurora', 'Minang', 'Katolik', 'Petualangan', 'Beludru', 'Hindu', 'Samudra', 'Islami'];

const STYLES = [['adat', 'Adat'], ['elegant', 'Elegan'], ['minimalis', 'Minimalis'], ['modern', 'Modern'], ['rustic', 'Kertas & kriya']];

export default function ThemeWall() {
  return (
    <section className='menyusul overflow-hidden py-20 lg:py-28'>
      <div className='mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-6 gap-y-3 px-5 sm:px-8 xl:px-0'>
        <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Undangan kalian <span className='stabilo'>jangan yang itu-itu lagi</span></h2>
        <Link href='/catalogue' className='inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>
          Lihat semua tema
        </Link>
      </div>
      <p className='mx-auto mt-4 max-w-6xl px-5 text-lg leading-relaxed text-(--redup) sm:px-8 xl:px-0'>
        Yang satu mau adat Jawa, yang satu lagi maunya komik pahlawan? Buka dulu dua-duanya, debatnya belakangan.
      </p>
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
