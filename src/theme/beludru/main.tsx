'use client';

import { Bodoni_Moda, Figtree } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import Isi, { CoverText } from '../kit/Isi';
import './beludru.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', preload: false });
const figtree = Figtree({ subsets: ['latin'], variable: '--f-body', preload: false });

const Lampu = () => <div className='bl-lampu' aria-hidden='true'><div className='g-ayun'><Aset n='lampu-gantung' /></div></div>;
/** Kain tirai melengkung di sambungan bagian */
const Tirai = () => <div className='a-sudut' aria-hidden='true'><div className='bl-valance' /></div>;

/** Elegan: tirai beludru yang terbuka seperti panggung, dengan lampu gantung dan lilin */
export default function Beludru(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='beludru' fonts={`${bodoni.variable} ${figtree.variable}`} openMs={1900}
      cover={(ctx) => (
        <>
          <div className='bl-curtain' aria-hidden='true' /><div className='bl-curtain bl-right' aria-hidden='true' />
          <div className='bl-valance' aria-hidden='true' />
          <Lampu />
          <CoverText ctx={ctx} button='Buka tirai' />
        </>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='pudar' gaya={{ people: 'hadap', story: 'garis', gallery: 'rapat' }}
          fotoAtas
          hero={<><div className='bl-valance' aria-hidden='true' /><Lampu /></>}
          before={{ events: <Tirai />, closing: <Tirai /> }}
          atas={{ people: <Adegan t={30}><Pasang n='kandelabra' w={13} x={9} y={0} warna='#e0b070' /></Adegan>, rsvp: <Adegan t={34}><Tengah n='lampu-gantung' w={25} y={-2} atas gerak='ayun' /></Adegan> }}
          bawah={{
            closing: (
              <Adegan t={104} className='bl-sorot'>
                {ctx.view.isWedding ? <Tengah n='sejoli-berdiri' w={60} y={5} warna='#21060d' /> : <Tengah n='lampu-gantung' w={52} y={20} />}
                <Pasang n='kandelabra' w={21} x={3} y={2} warna='#e0b070' />
              </Adegan>
            ),
          }}
          titles={{ events: 'Susunan acara', story: 'Babak pertama', rsvp: 'Kehadiran Anda', closing: 'Sampai jumpa di panggung' }}
        />
      )}
    </ThemeShell>
  );
}
