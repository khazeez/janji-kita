'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LOWEST_PRICE } from '@/lib/packages';
import InvitationDeck, { DECK } from './InvitationDeck';

export default function Hero() {
  const [theme, setTheme] = useState(DECK[0]);
  return (
    <section className='kertas-polos overflow-clip px-5 pb-14 pt-28 sm:px-8 lg:pb-16'>
      <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_540px]'>
        <div>
          <h1 className='judul text-5xl leading-[1.1] sm:text-7xl lg:text-6xl xl:text-7xl'>Undangan digital, <span className='stabilo'>tinggal disebar</span></h1>
          <p className='mt-6 max-w-md text-lg leading-relaxed text-(--redup)'>
            Pilih tema, isi acaranya, kirim lewat WhatsApp. Siapa yang datang, tercatat sendiri.
          </p>
          <Link href={`/create?category=wedding&theme=${theme}`} className='mt-8 inline-flex min-h-14 items-center gap-3 tombol bg-pink-600 px-7 text-lg font-semibold text-white hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'>
            Bikin undangan <ArrowRight size={20} aria-hidden='true' />
          </Link>
          <p className='mt-4 text-(--redup)'>Bikinnya gratis. Mulai {LOWEST_PRICE} saat mau disebar.</p>
        </div>
        <InvitationDeck theme={theme} onTheme={setTheme} />
      </div>
    </section>
  );
}
