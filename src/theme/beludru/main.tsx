'use client';

import { Bodoni_Moda, Figtree } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Pasang, Tengah } from '../kit/Adegan';
import Isi, { CoverText } from '../kit/Isi';
import './beludru.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', preload: false });
const figtree = Figtree({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Mawar bertingkat: satu besar di tengah, dua mengapit di belakangnya */
const Mawar = () => <Adegan t={48}><Pasang n='mawar-merah' w={25} x={14} y={-2} putar={-14} /><Tengah n='mawar-merah' w={34} y={-1} /></Adegan>;

/** Elegan: tirai beludru yang terbuka seperti panggung, dengan mawar merah */
export default function Beludru(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='beludru' fonts={`${bodoni.variable} ${figtree.variable}`} openMs={1900}
      cover={(ctx) => (
        <>
          <div className='bl-curtain' aria-hidden='true' /><div className='bl-curtain bl-right' aria-hidden='true' />
          <div className='bl-valance' aria-hidden='true' />
          <CoverText ctx={ctx} button='Buka tirai' />
        </>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='pudar' gaya={{ people: 'hadap', story: 'garis', gallery: 'rapat' }}
          hero={<div className='bl-valance' aria-hidden='true' />}
          bawah={{
            hero: <Mawar />, story: <Mawar />, rsvp: <Mawar />,
            closing: (
              <Adegan t={104} className='bl-sorot'>
                {ctx.view.isWedding ? <Tengah n='sejoli-berdiri' w={60} y={5} warna='#21060d' /> : <Tengah n='mawar-merah' w={52} y={4} />}
                <Pasang n='mawar-merah' w={36} x={-8} y={-5} putar={8} />
              </Adegan>
            ),
          }}
          titles={{ events: 'Susunan acara', story: 'Babak pertama', rsvp: 'Kehadiran Anda', closing: 'Sampai jumpa di panggung' }}
        />
      )}
    </ThemeShell>
  );
}
