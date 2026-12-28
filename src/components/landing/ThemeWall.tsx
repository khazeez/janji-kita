import Link from 'next/link';

const THEMES = ['Jawa', 'Origami', 'Bali', 'Pahlawan', 'Aurora', 'Minang', 'Katolik', 'Petualangan', 'Beludru', 'Hindu'];

const STYLES = [['adat', 'Adat'], ['elegant', 'Elegan'], ['minimalis', 'Minimalis'], ['modern', 'Modern'], ['rustic', 'Kertas & kriya']];

export default function ThemeWall() {
  return (
    <section className='bg-white py-16 text-[#2a0b26] lg:py-20'>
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
      <ul tabIndex={0} aria-label='Contoh tema' className='mt-8 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 sm:scroll-px-8 sm:gap-6 sm:px-8 xl:scroll-px-[calc((100vw-72rem)/2)] xl:px-[calc((100vw-72rem)/2)]'>
        {THEMES.map((name) => (
          <li key={name} className='w-[44vw] flex-shrink-0 snap-start sm:w-[212px]'>
            <Link href={`/catalogue/${name}`} className='group block'>
              <img
                src={`/images/tema/${name.toLowerCase()}.webp`} alt='' width={600} height={857} loading='lazy' decoding='async'
                className='aspect-[7/10] w-full rounded-xl object-cover'
              />
              <span className='mt-3 block font-medium group-hover:underline'>{name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
