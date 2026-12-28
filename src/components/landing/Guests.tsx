'use client';

import { useState } from 'react';
import Link from 'next/link';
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
    <section id='fitur' className='scroll-mt-16 overflow-hidden bg-pink-100 px-5 py-20 text-[#2a0b26] sm:px-8 lg:py-28'>
      <div className='mx-auto grid max-w-6xl items-center gap-x-20 gap-y-14 lg:grid-cols-2'>
        <div>
          <h2 className='judul max-w-lg text-balance text-4xl leading-[1.1] md:text-6xl'>
            Katering tanya berapa porsi? Kamu sudah tahu.
          </h2>
          <dl className='mt-10 space-y-6'>
            {STEPS.map(([title, text]) => (
              <div key={title} className='grid gap-1 sm:grid-cols-[7rem_1fr]'>
                <dt className='text-lg font-semibold'>{title}</dt>
                <dd className='max-w-sm leading-relaxed text-[#5a4455]'>{text}</dd>
              </div>
            ))}
          </dl>
          <Link href='/buku-tamu' className='mt-8 inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-[#2a0b26]'>
            Coba check-in tamunya
          </Link>
        </div>

        <div className='relative'>
          {/* Tumpukan kertas daftar tamu */}
          <div aria-hidden='true' className='absolute inset-0 translate-y-3 rotate-3 rounded-2xl bg-pink-300' />
          <div aria-hidden='true' className='absolute inset-0 translate-y-1 -rotate-2 rounded-2xl bg-pink-50 shadow-[0_10px_30px_-12px_rgba(42,11,38,.3)]' />
          <div className='relative rounded-2xl bg-white p-5 shadow-[0_30px_60px_-24px_rgba(42,11,38,.45)] sm:p-8'>
          <p role='status' className='flex items-baseline gap-3'>
            <span className='judul text-9xl leading-none text-pink-600'>{total}</span>
            <span className='text-xl font-medium'>porsi perlu disiapkan</span>
          </p>
          <p className='mt-4 text-[#6b5566]'>Coba tambah atau kurangi tamunya, angkanya ikut berubah.</p>
          <ul aria-label='Contoh jawaban tamu' className='mt-6 divide-y divide-[#2a0b26]/10 border-t border-[#2a0b26]/10'>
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
      </div>
    </section>
  );
}
