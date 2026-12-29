'use client';

import { Plus_Jakarta_Sans } from 'next/font/google';
import { GuestGreeting, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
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

/** Magnolia di atas daun monstera */
const Magnolia = () => <Adegan t={46}><Pasang n='monstera' w={42} x={3} y={6} putar={-10} /><Tengah n='magnolia' w={52} y={1} /></Adegan>;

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
          ctx={ctx} order={['photo', 'open', 'people', 'count', 'story', 'events', 'calendar', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' gaya={{ people: 'hadap', story: 'kartu', gallery: 'rapat', events: 'berdampingan' }}
          bawah={{ hero: <Magnolia />, calendar: <Magnolia />, closing: <Adegan t={66}><Pasang n='monstera' w={56} x={-6} y={5} putar={-14} /><Pasang n='magnolia' w={44} x={3} y={3} putar={-10} /><Tengah n='magnolia' w={52} y={-2} /></Adegan> }}
          titles={{ story: 'Cerita kami', events: 'Acara', count: 'Menuju acara', gift: 'Kirim hadiah' }}
        /></>
      )}
    </ThemeShell>
  );
}
