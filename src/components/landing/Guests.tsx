'use client';

import { useState } from 'react';
import Link from 'next/link';
import Doodle from '@/components/coretan/Doodle';
import { Minus, Plus } from 'lucide-react';

const START = [
  { name: 'Ahmad Setiawan', pax: 3 },
  { name: 'Rina Wijaya', pax: 2 },
  { name: 'Hendra Gunawan', pax: 4 },
  { name: 'Bagas Prakoso', pax: 0 },
];

const answer = (pax: number) => ['Tidak bisa hadir', 'Datang sendiri', 'Datang berdua', 'Datang bertiga', 'Datang berempat'][pax] || `Datang ber-${pax}`;

const stepButton =
  'flex h-11 w-11 items-center justify-center coret bg-(--lembar) transition-colors hover:border-pink-600 hover:text-pink-600 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-pink-600';

/** Manfaat pengelolaan tamu, dengan hitungan porsi yang bisa dicoba */
export default function Guests() {
  const [guests, setGuests] = useState(START);
  const total = guests.reduce((sum, g) => sum + g.pax, 0);
  const change = (index: number, by: number) =>
    setGuests(guests.map((g, i) => (i === index ? { ...g, pax: g.pax + by } : g)));

  return (
    <section id='fitur' className='menyusul scroll-mt-16 kertas-garis overflow-hidden px-5 py-20 sm:px-8 lg:py-28'>
      <div className='mx-auto grid max-w-6xl items-center gap-x-20 gap-y-14 lg:grid-cols-2'>
        <div>
          <h2 className='judul max-w-lg text-balance text-4xl leading-[1.1] md:text-6xl'>
            Katering telepon lagi? <span className='stabilo'>Tinggal sebut angkanya.</span>
          </h2>
          <p className='mt-6 max-w-md text-lg leading-relaxed text-(--redup)'>
            Pak Ahmad mendadak bawa anak? Bagas batal datang? Totalnya ikut berubah begitu mereka menjawab. Yang belum jawab juga kelihatan, jadi kamu tahu siapa yang perlu dicolek lagi.
          </p>
          <Link href='/buku-tamu' className='mt-8 inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>
            Lihat yang terjadi di hari H
          </Link>
        </div>

        <div className='relative'>
          {/* Tumpukan kertas daftar tamu */}
          <div aria-hidden='true' className='absolute inset-0 translate-y-3 rotate-3 border-2 border-(--tinta)/50 bg-(--lembar)' />
          <div aria-hidden='true' className='absolute inset-0 translate-y-1 -rotate-2 border-2 border-(--tinta)/50 bg-(--kertas)' />
          <div className='kertas-kuning relative border-2 border-(--tinta) p-5 sm:p-8'>
          <p role='status' className='flex items-baseline gap-3'>
            <span className='judul relative px-6 text-8xl leading-none text-pink-700'>{total}<Doodle name='lingkaran' stretch className='absolute -inset-x-1 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+.5rem)]' /></span>
            <span className='text-xl font-medium'>porsi perlu disiapkan</span>
          </p>
          <p className='mt-4 text-(--redup)'>Coba deh, tambah atau kurangi tamunya.</p>
          <ul aria-label='Contoh jawaban tamu' className='mt-6 baris'>
            {guests.map((g, i) => (
              <li key={g.name} className='flex items-center justify-between gap-3 py-3'>
                <div className='min-w-0'>
                  <p className='truncate font-semibold'>{g.name}</p>
                  <p className='text-sm text-(--redup)'>{answer(g.pax)}</p>
                </div>
                <div className='flex flex-shrink-0 items-center gap-1'>
                  <button type='button' className={stepButton} disabled={!g.pax} onClick={() => change(i, -1)} aria-label={`Kurangi ${g.name}`}><Minus size={16} /></button>
                  <span className='w-9 text-center text-lg font-semibold tabular-nums'>{g.pax}</span>
                  <button type='button' className={stepButton} disabled={g.pax > 8} onClick={() => change(i, 1)} aria-label={`Tambah ${g.name}`}><Plus size={16} /></button>
                </div>
              </li>
            ))}
          </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
