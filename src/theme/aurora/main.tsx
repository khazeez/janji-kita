'use client';

import type { CSSProperties } from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Tulis, TombolTema, Hias, GuestGreeting, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Tengah } from '../kit/Adegan';
import Isi, { Title } from '../kit/Isi';
import './aurora.css';
import './varian.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

function Sky({ photo }: { photo?: string }) {
  return (
    <Hias el='langit' latar='isi' className='au-sky'>
      {photo ? <img src={photo} alt='' /> : <><i /><i /><i /></>}
    </Hias>
  );
}

/** Bola kaca berwarna di tepi halaman; `w` persen lebar halaman */
const Bola = ({ w, x, y = 60, c, kiri }: { w: number; x: number; y?: number; c: string; kiri?: boolean }) => (
  <div className='a-sudut' aria-hidden='true'><Hias as='span' el={`bola_${Math.round(w)}`} className='au-bola g-apung' style={{ width: `${w}%`, [kiri ? 'left' : 'right']: `${-x}%`, translate: `0 -${y}%`, '--c': c } as CSSProperties} /></div>
);

/** Kaca modern: kartu bening di atas warna yang bergerak pelan */
export default function Aurora(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='aurora' fonts={jakarta.variable}
      cover={(ctx) => (
        <>
          <Sky photo={ctx.view.photos[0]} />
          <div className='au-cover'>
            <div className='au-glass'>
              <Tulis el='label'>{ctx.view.isWedding ? 'Undangan pernikahan' : 'Undangan'}</Tulis>
              <Title ctx={ctx} />
              <GuestGreeting name={ctx.guestName} />
              <TombolTema onClick={ctx.open}>Buka undangan</TombolTema>
            </div>
          </div>
        </>
      )}
    >
      {(ctx) => (
        <><Sky />
        <Isi
          ctx={ctx} order={['open', 'people', 'count', 'story', 'events', 'calendar', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' judul='naik' fotoAtas
          before={{
            people: <Bola w={26} x={9} c='#ff7a59' />, story: <Bola w={17} x={-4} y={40} c='#ffc93d' kiri />, events: <Bola w={30} x={13} c='#2fa3b4' kiri />,
            calendar: <Bola w={18} x={-3} y={70} c='#ff7a59' />, gallery: <Bola w={26} x={10} c='#ffc93d' kiri />, rsvp: <Bola w={30} x={12} c='#2fa3b4' />,
          }}
          gaya={{ people: 'hadap', story: 'tumpuk', gallery: 'sampul', events: 'angka', calendar: 'pekan', count: 'lingkar' }}
          bawah={{ closing: <Adegan t={78} className='au-akhir'><Hias as='i' el='bola' className='au-bola' />{ctx.view.isWedding && <Tengah n='sejoli-jalan' w={36} y={0} warna='#0f2f38' />}</Adegan> }}
          titles={{ story: 'Cerita kami', events: 'Acara', count: 'Menuju acara', gift: 'Kirim hadiah', rsvp: 'Bisa hadir?' }}
        /></>
      )}
    </ThemeShell>
  );
}
