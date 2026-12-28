'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

const START = [
  { name: 'Ahmad Setiawan', pax: 3 },
  { name: 'Rina Wijaya', pax: 2 },
  { name: 'Dewi Lestari', pax: 1 },
  { name: 'Hendra Gunawan', pax: 4 },
  { name: 'Bagas Prakoso', pax: 0 },
];

const stepButton =
  'flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/40 transition-colors hover:border-white disabled:opacity-30 focus-visible:outline-3 focus-visible:outline-[#ffc93c]';

/** Contoh hitungan porsi yang bisa dicoba */
export default function Portions() {
  const [guests, setGuests] = useState(START);
  const total = guests.reduce((sum, g) => sum + g.pax, 0);
  const change = (index: number, by: number) =>
    setGuests(guests.map((g, i) => (i === index ? { ...g, pax: g.pax + by } : g)));

  return (
    <section className='bg-[#2a0b26] px-5 py-20 text-white sm:px-8 lg:py-28'>
      <div className='mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20'>
        <div>
          <h2 className='text-balance text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl'>Katering tanya jumlah porsi. Kamu punya jawabannya.</h2>
          <p role='status' className='mt-6 flex items-end gap-5 text-[#ffc93c]'>
            <span className='text-[clamp(9rem,24vw,18rem)] font-bold leading-[.85] tracking-tighter tabular-nums'>{total}</span>
            <span className='pb-3 text-2xl font-semibold'>porsi</span>
          </p>
        </div>
        <div>
          <p className='mb-4 text-lg'>Coba ubah jumlah orangnya:</p>
          <ul className='divide-y divide-white/20 border-y border-white/20'>
            {guests.map((g, i) => (
              <li key={g.name} className='flex items-center justify-between gap-3 py-3'>
                <div className='min-w-0'>
                  <p className='truncate text-lg font-semibold'>{g.name}</p>
                  <p className='text-white/75'>{g.pax ? 'Hadir' : 'Tidak hadir'}</p>
                </div>
                <div className='flex flex-shrink-0 items-center gap-2'>
                  <button type='button' className={stepButton} disabled={!g.pax} onClick={() => change(i, -1)} aria-label={`Kurangi ${g.name}`}><Minus size={18} /></button>
                  <span className='w-8 text-center text-xl font-bold tabular-nums'>{g.pax}</span>
                  <button type='button' className={stepButton} disabled={g.pax > 8} onClick={() => change(i, 1)} aria-label={`Tambah ${g.name}`}><Plus size={18} /></button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
