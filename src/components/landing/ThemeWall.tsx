import Link from 'next/link';

const THEMES = ['Jawa', 'Origami', 'Bali', 'Pahlawan', 'Aurora', 'Minang', 'Katolik', 'Petualangan', 'Beludru', 'Hindu'];

const STYLES = [['adat', 'Adat'], ['elegant', 'Elegan'], ['minimalis', 'Minimalis'], ['modern', 'Modern'], ['rustic', 'Kertas & kriya']];

export default function ThemeWall() {
  return (
    <section className='bg-white py-20 text-[#2a0b26] lg:py-28'>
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
      <ul tabIndex={0} aria-label='Contoh tema' className='mt-4 flex snap-x scroll-px-5 gap-6 overflow-x-auto px-5 pb-12 pt-6 sm:scroll-px-8 sm:gap-9 sm:px-8 xl:scroll-px-[calc((100vw-72rem)/2)] xl:px-[calc((100vw-72rem)/2)]'>
        {THEMES.map((name) => (
          <li key={name} className='group w-[44vw] flex-shrink-0 snap-start sm:w-[212px]'>
            <Link href={`/catalogue/${name}`} className='block'>
              <img
                src={`/images/tema/${name.toLowerCase()}.webp`} alt='' width={600} height={857} loading='lazy' decoding='async'
                className='aspect-[7/10] w-full rounded-xl object-cover shadow-[0_20px_40px_-14px_rgba(42,11,38,.45)] transition-transform duration-300 group-odd:-rotate-2 group-even:translate-y-3 group-even:rotate-2 group-hover:-translate-y-1 group-hover:rotate-0'
              />
              <span className='mt-7 block font-medium group-hover:underline'>{name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
