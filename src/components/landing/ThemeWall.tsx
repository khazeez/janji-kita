import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const THEMES = [
  'Hindu', 'Origami', 'Minang', 'Kinetik', 'Gulungan', 'Jawa', 'Pahlawan', 'Lorong', 'Bali', 'Poster',
  'Katolik', 'Samudra', 'Beludru', 'Robotika', 'Islami', 'Shinobi', 'Aurora', 'Coretan', 'Monokrom', 'Petualangan',
];

export default function ThemeWall() {
  return (
    <section className='overflow-hidden bg-white py-20 text-[#2a0b26] lg:py-28'>
      <div className='mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 sm:px-8'>
        <h2 className='max-w-2xl text-balance text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl'>Dari batik kawung sampai komik pahlawan</h2>
        <Link href='/catalogue' className='inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-pink-700 underline decoration-2 underline-offset-8 hover:text-[#2a0b26]'>
          Lihat semua tema <ArrowRight size={20} aria-hidden='true' />
        </Link>
      </div>
      <ul tabIndex={0} aria-label='Contoh tema' className='mt-12 grid snap-x scroll-px-5 auto-cols-[42vw] grid-flow-col grid-rows-2 gap-4 overflow-x-auto px-5 pb-6 sm:auto-cols-[210px] sm:scroll-px-8 sm:gap-5 sm:px-8'>
        {THEMES.map((name) => (
          <li key={name} className='snap-start'>
            <Link href={`/catalogue/${name}`} className='group block'>
              <img
                src={`/images/tema/${name.toLowerCase()}.webp`} alt='' width={600} height={857} loading='lazy' decoding='async'
                className='aspect-[7/10] w-full rounded-xl object-cover transition-transform duration-300 group-hover:-translate-y-1'
              />
              <span className='mt-2 block font-semibold group-hover:underline'>{name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
