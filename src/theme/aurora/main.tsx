'use client';

import { Plus_Jakarta_Sans } from 'next/font/google';
import { GuestGreeting, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Aset, Pasang, Pojok, Semat, Sudut, Tengah } from '../kit/Adegan';
import Isi, { Taburan, Title } from '../kit/Isi';
import './aurora.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

function Sky({ photo }: { photo?: string }) {
  return (
    <div className='au-sky' aria-hidden='true'>
      {photo ? <img src={photo} alt='' /> : <><i /><i /><i /></>}
    </div>
  );
}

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
              <p>{ctx.view.isWedding ? 'Undangan pernikahan' : 'Undangan'}</p>
              <Title ctx={ctx} />
              <GuestGreeting name={ctx.guestName} />
              <button type='button' className='k-button' onClick={ctx.open}>Buka undangan</button>
            </div>
          </div>
        </>
      )}
    >
      {(ctx) => (
        <><Sky /><Taburan gaya='lintas'><Aset n='kupu-biru' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'count', 'story', 'events', 'calendar', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' fotoAtas semat={<Semat n='semat-aurora' />}
          hero={<><Pojok n='buket-aurora' w={36} di='kanan-atas' /><Pojok n='buket-aurora' w={44} di='kiri-bawah' /></>}
          before={{
            people: <Sudut n='sisi-aurora' w={24} />, events: <Sudut n='sisi-aurora-2' w={24} sisi='kiri' />, calendar: <Sudut n='sisi-aurora' w={24} y={52} />,
            gallery: <Sudut n='sisi-aurora-2' w={24} sisi='kiri' />, rsvp: <Sudut n='sisi-aurora' w={24} />,
          }}
          gaya={{ people: 'hadap', story: 'kelok', gallery: 'rapat', events: 'berdampingan' }}
          bawah={{ closing: <Adegan t={62}><Pasang n='buket-aurora' w={60} jungkir balik />{ctx.view.isWedding && <Tengah n='sejoli-jalan' w={24} y={1} warna='#0f2f38' />}</Adegan> }}
          titles={{ story: 'Cerita kami', events: 'Acara', count: 'Menuju acara', gift: 'Kirim hadiah', rsvp: 'Bisa hadir?' }}
        /></>
      )}
    </ThemeShell>
  );
}
