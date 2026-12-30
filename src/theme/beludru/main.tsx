'use client';

import { Bodoni_Moda, Figtree } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Pasang, Pojok, Semat, Sudut, Tengah } from '../kit/Adegan';
import Isi, { CoverText } from '../kit/Isi';
import './beludru.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', preload: false });
const figtree = Figtree({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Elegan: tirai beludru yang terbuka seperti panggung, dengan mawar merah */
export default function Beludru(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='beludru' fonts={`${bodoni.variable} ${figtree.variable}`} openMs={1900}
      cover={(ctx) => (
        <>
          <div className='bl-curtain' aria-hidden='true' /><div className='bl-curtain bl-right' aria-hidden='true' />
          <div className='bl-valance' aria-hidden='true' />
          <div className='bl-bunga'><Pojok n='buket-beludru' w={62} di='kiri-bawah' /><Pojok n='buket-beludru' w={40} di='kanan-bawah' /></div>
          <CoverText ctx={ctx} button='Buka tirai' />
        </>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='pudar' gaya={{ people: 'hadap', story: 'garis', gallery: 'rapat' }}
          fotoAtas semat={<Semat n='semat-beludru' />}
          hero={<><div className='bl-valance' aria-hidden='true' /><Pojok n='buket-beludru' w={56} di='kiri-bawah' /></>}
          before={{
            people: <Sudut n='sisi-beludru' w={24} />, story: <Sudut n='sisi-beludru-2' w={24} sisi='kiri' />, calendar: <Sudut n='sisi-beludru' w={24} />,
            gallery: <Sudut n='sisi-beludru-2' w={24} sisi='kiri' />, rsvp: <Sudut n='sisi-beludru' w={24} />,
          }}
          bawah={{
            closing: (
              <Adegan t={104} className='bl-sorot'>
                {ctx.view.isWedding ? <Tengah n='sejoli-berdiri' w={60} y={5} warna='#21060d' /> : <Tengah n='mawar-merah' w={52} y={4} />}
                <Pasang n='buket-beludru' w={46} jungkir balik />
              </Adegan>
            ),
          }}
          titles={{ events: 'Susunan acara', story: 'Babak pertama', rsvp: 'Kehadiran Anda', closing: 'Sampai jumpa di panggung' }}
        />
      )}
    </ThemeShell>
  );
}
