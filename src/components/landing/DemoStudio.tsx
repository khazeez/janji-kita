'use client';

import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

const LANGKAH = [
  ['Gedein namanya', 'Tarik ujungnya, langsung besar. Hurufnya juga bisa diganti.'],
  ['Geser fotonya', 'Taruh di mana saja, miringin dikit juga boleh.'],
  ['Ganti suasananya', 'Nggak cocok warnanya? Sekali pilih, langsung berubah.'],
  ['Kasih animasi', 'Biar undangannya bergerak waktu dibuka tamu.'],
];

/** Peragaan studio: satu undangan yang diubah langkah demi langkah. Geraknya di beranda.css. */
export default function DemoStudio() {
  const [jeda, setJeda] = useState(false);
  return (
    <div className='demo mt-10 grid items-center gap-x-16 gap-y-8 lg:mt-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]' data-jeda={jeda || undefined}>
      <div className='demo-meja coret relative h-[27rem] overflow-hidden sm:h-[31rem]'>
        <div aria-hidden='true' className='demo-kertas'>
          <div className='demo-foto'><div className='demo-lengkung'><img src='/images/opt/imam81.webp' alt='' loading='lazy' decoding='async' /></div><i className='demo-pilih' /></div>
          <div className='demo-nama'><span className='demo-huruf'>Kinan &amp; Baskara</span><i className='demo-pilih' /></div>
          <div className='demo-tanggal'>{['Minggu,', '11', 'Juli', '2027'].map((k, i) => <span key={k} style={{ '--i': i } as React.CSSProperties}>{k} </span>)}</div>
        </div>
        <svg aria-hidden='true' viewBox='0 0 24 24' className='demo-panah' fill='#2f332b' stroke='#fff' strokeWidth='1.5' strokeLinejoin='round'><path d='M4 2.5 20 12l-7 1.6L9.4 20z' /></svg>
        <button type='button' onClick={() => setJeda(!jeda)} aria-label={jeda ? 'Jalankan peragaan' : 'Jeda peragaan'} className='absolute bottom-1 left-1 flex h-11 w-11 items-center justify-center rounded-full text-[#64675a] focus-visible:outline-2 focus-visible:outline-pink-600 motion-reduce:hidden'>{jeda ? <Play size={18} /> : <Pause size={18} />}</button>
      </div>
      <ol className='space-y-5'>
        {LANGKAH.map(([judul, isi], i) => (
          <li key={judul} className='g-muncul' style={{ '--i': i } as React.CSSProperties}>
            <h3 className='judul text-3xl leading-tight sm:text-4xl'><span className='demo-tanda' style={{ '--ke': i } as React.CSSProperties}>{judul}</span></h3>
            <p className='mt-1 text-lg leading-relaxed text-(--redup)'>{isi}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
