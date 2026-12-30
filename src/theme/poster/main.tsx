'use client';

import { Anton, Archivo } from 'next/font/google';
import { dateParts, GuestGreeting, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Sudut, Tengah } from '../kit/Adegan';
import Isi, { Title } from '../kit/Isi';
import './poster.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const archivo = Archivo({ subsets: ['latin'], variable: '--f-body', preload: false });

function BigDate({ iso }: { iso?: string }) {
  const date = dateParts(iso);
  if (!date) return null;
  return (
    <p className='po-date'>
      <span className='sr-only'>{date.day} {date.month} {date.year}</span>
      <span aria-hidden='true'>{date.dayPadded}</span>
      <span aria-hidden='true'>{date.monthNumber}</span>
    </p>
  );
}

const HITAM = '#131313';
/** Tegas: kuning-hitam dengan tanggal sebesar poster konser */
export default function Poster(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='poster' fonts={`${anton.variable} ${archivo.variable}`} openMs={700}
      cover={(ctx) => (
        <div className='po-cover'>
          <BigDate iso={ctx.view.events[0]?.startTime} />
          <Title ctx={ctx} />
          <div>
            <GuestGreeting name={ctx.guestName} />
            <button type='button' className='k-button' onClick={ctx.open}>Buka undangan</button>
          </div>
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['photo', 'open', 'people', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='samping' gaya={{ people: 'kartu', story: 'nomor', gallery: 'rapat' }}
          hero={<BigDate iso={ctx.view.events[0]?.startTime} />}
          before={{
            people: <Sudut n='mawar-merah' w={42} x={12} y={38} putar={-12} />, events: <Sudut n='dahan-ek' w={40} x={6} y={8} warna={HITAM} />,
            gallery: <Sudut n='mawar-merah' w={36} x={11} y={36} putar={-12} />, rsvp: <Sudut n='dahan-ek' w={40} x={6} y={70} warna={HITAM} />,
          }}
          bawah={{ closing: <Adegan t={116}><Tengah n='mawar-merah' w={88} x={17} y={-14} putar={-10} /></Adegan> }}
          titles={{ events: 'Catat', count: 'Hitung mundur', story: 'Ceritanya', gallery: 'Galeri', gift: 'Kirim hadiah', rsvp: 'Anda datang?', closing: 'Sampai jumpa' }}
        />
      )}
    </ThemeShell>
  );
}
