'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

const START = [
  { name: 'Ahmad Setiawan', pax: 3 },
  { name: 'Rina Wijaya', pax: 2 },
  { name: 'Hendra Gunawan', pax: 4 },
  { name: 'Bagas Prakoso', pax: 0 },
];

const STEPS = [
  ['Kirim', 'Masukkan daftar tamu dari Excel. Tiap orang dapat link undangan dengan namanya sendiri.'],
  ['Dijawab', 'Tamu tinggal ketuk hadir atau tidak, lalu isi datang berapa orang. Tidak perlu pasang aplikasi.'],
  ['Dipindai', 'Di pintu masuk, QR tamu dipindai pakai HP biasa. Setelah acara, unduh rekapnya sebagai Excel.'],
];

const answer = (pax: number) => ['Tidak bisa hadir', 'Datang sendiri', 'Datang berdua', 'Datang bertiga', 'Datang berempat'][pax] || `Datang ber-${pax}`;

const stepButton =
  'flex h-11 w-11 items-center justify-center rounded-full border border-[#2a0b26]/25 transition-colors hover:border-pink-600 hover:text-pink-600 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-pink-600';

/** Manfaat pengelolaan tamu, dengan hitungan porsi yang bisa dicoba */
export default function Guests() {
  const [guests, setGuests] = useState(START);
  const total = guests.reduce((sum, g) => sum + g.pax, 0);
  const change = (index: number, by: number) =>
    setGuests(guests.map((g, i) => (i === index ? { ...g, pax: g.pax + by } : g)));

  return (
    <section id='fitur' className='scroll-mt-16 bg-white px-5 py-16 text-[#2a0b26] sm:px-8 lg:py-28'>
      <div className='mx-auto grid max-w-6xl gap-x-20 gap-y-14 lg:grid-cols-2'>
        <div>
          <h2 className='judul max-w-lg text-balance text-4xl leading-[1.1] md:text-6xl'>
            Katering tanya berapa porsi? Kamu sudah tahu.
          </h2>
          <dl className='mt-10 space-y-6'>
            {STEPS.map(([title, text]) => (
              <div key={title} className='grid gap-1 sm:grid-cols-[7rem_1fr]'>
                <dt className='text-lg font-semibold'>{title}</dt>
                <dd className='max-w-sm leading-relaxed text-[#6b5566]'>{text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <p role='status' className='flex items-baseline gap-3'>
            <span className='judul text-9xl leading-none text-pink-600'>{total}</span>
            <span className='text-xl font-medium'>porsi perlu disiapkan</span>
          </p>
          <p className='mt-4 text-[#6b5566]'>Coba tambah atau kurangi tamunya, angkanya ikut berubah.</p>
          <ul aria-label='Contoh jawaban tamu' className='mt-6 divide-y divide-[#2a0b26]/10 border-y border-[#2a0b26]/10'>
            {guests.map((g, i) => (
              <li key={g.name} className='flex items-center justify-between gap-3 py-3'>
                <div className='min-w-0'>
                  <p className='truncate font-semibold'>{g.name}</p>
                  <p className='text-sm text-[#6b5566]'>{answer(g.pax)}</p>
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
    </section>
  );
}
