'use client';

import { useState } from 'react';
import Link from 'next/link';
import SectionHead from './SectionHead';
import { Envelope } from './Story';

/** Penutup cerita: giliran pengunjung menulis nama pertamanya */
export default function Closing() {
  const [name, setName] = useState('');
  return (
    <section className='menyusul kertas-polos overflow-hidden px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_28rem]'>
        <div>
          <SectionHead title={<>Kalian pasti juga punya <span className='stabilo'>satu nama itu</span></>}>
            Orang yang kalau dia datang, rasanya lengkap. Siapa yang mau kalian tulis paling atas?
          </SectionHead>
          <label className='mt-7 block max-w-sm'>
            <span className='font-semibold'>Nama pertama di daftar kalian</span>
            <input
              value={name} onChange={(e) => setName(e.target.value)} maxLength={24} autoComplete='off' placeholder='Misalnya: Ibu'
              className='mt-2 block min-h-12 w-full coret bg-(--lembar) px-4 text-lg placeholder:text-(--redup) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'
            />
          </label>
          <Link href='/create' className='tombol mt-6 inline-flex min-h-14 items-center bg-pink-600 px-7 text-lg font-semibold text-white hover:bg-pink-700'>Bikin undangannya</Link>
          <p className='mt-4 text-(--redup)'>Gratis sampai kalian siap menyebarnya.</p>
        </div>
        <Envelope name={name.trim() || '…'} />
      </div>
      <p className='mx-auto mt-14 max-w-6xl text-sm text-(--redup)'>Budi, Siti, dan Mbah Uti cuma tokoh cerita. Rindunya yang beneran.</p>
    </section>
  );
}
