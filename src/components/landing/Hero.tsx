import type { CSSProperties } from 'react';
import Link from 'next/link';
import { SITE_TAGLINE } from '@/lib/site';
import TumpukanUndangan from './TumpukanUndangan';

export default function Hero() {
  return (
    <section className='kertas-polos overflow-clip px-5 pb-10 pt-28 sm:px-8 lg:pt-32'>
      <div className='mx-auto grid max-w-6xl items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]'>
        <div className='lg:pb-10'>
          <h1 className='judul text-[3.5rem] leading-[1.02] sm:text-8xl xl:text-[6.75rem]'>{SITE_TAGLINE.map((kata, i) => <span key={kata} className='g-kata block' style={{ '--i': i } as CSSProperties}><span className={i === 2 ? 'stabilo stabilo-awal' : ''}>{kata}</span>{' '}</span>)}</h1>
          <p className='mt-7 max-w-lg text-xl font-semibold leading-relaxed'>Tunjukkan kreativitasmu, coba desain sendiri undanganmu sesuka hati.</p>
          <p className='mt-2 max-w-lg text-lg leading-relaxed text-(--redup)'>Mulai dari halaman kosong atau template yang kamu suka. Utak-atik sepuasnya, gratis. Kalau sudah pas, tinggal sebar lewat WhatsApp.</p>
          <div className='mt-8 flex flex-wrap gap-3'>
            <Link href='/create' className='tombol inline-flex min-h-14 items-center bg-pink-600 px-7 text-lg font-semibold text-white hover:bg-pink-700'>Bikin undangan</Link>
            <Link href='/catalogue' className='tombol inline-flex min-h-14 items-center bg-(--lembar) px-7 text-lg font-semibold'>Lihat template</Link>
          </div>
        </div>
        <TumpukanUndangan />
      </div>
    </section>
  );
}
