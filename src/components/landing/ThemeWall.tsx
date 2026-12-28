import Link from 'next/link';
import ThemeMarquee from './ThemeMarquee';

// Jumlahnya genap supaya miring kiri-kanannya tetap berselang di sambungan
const THEMES = ['Jawa', 'Origami', 'Bali', 'Pahlawan', 'Aurora', 'Minang', 'Katolik', 'Petualangan', 'Beludru', 'Hindu', 'Samudra', 'Islami'];

const STYLES = [['adat', 'Adat'], ['elegant', 'Elegan'], ['minimalis', 'Minimalis'], ['modern', 'Modern'], ['rustic', 'Kertas & kriya']];

export default function ThemeWall() {
  return (
    <section className='overflow-hidden bg-white py-20 text-[#2a0b26] lg:py-28'>
      <div className='mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-6 gap-y-3 px-5 sm:px-8 xl:px-0'>
        <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Kalian lebih suka yang mana?</h2>
        <Link href='/catalogue' className='inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-[#2a0b26]'>
          Lihat semua tema
        </Link>
      </div>
      <p className='mx-auto mt-4 max-w-6xl px-5 text-lg leading-relaxed text-[#6b5566] sm:px-8 xl:px-0'>
        Gunungan wayang, lipatan kertas, atau komik pahlawan? Ketuk satu dan buka seperti tamu kalian nanti.
      </p>
      <nav aria-label='Gaya tema' className='scrollbar-hide mx-auto mt-6 flex max-w-6xl gap-2 overflow-x-auto px-5 py-1 sm:px-8 xl:px-0'>
        {STYLES.map(([segment, label]) => (
          <Link key={segment} href={`/catalogue?gaya=${segment}`} className='flex min-h-11 flex-shrink-0 items-center rounded-full border border-[#2a0b26]/20 px-4 text-sm font-medium transition-colors hover:border-[#2a0b26]'>
            {label}
          </Link>
        ))}
      </nav>
      <ThemeMarquee themes={THEMES} />
    </section>
  );
}
