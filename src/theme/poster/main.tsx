'use client';

import { Anton, Archivo } from 'next/font/google';
import { dateParts, GuestGreeting, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Pasang, Tengah } from '../kit/Adegan';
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
/** Dahan ek sablon, mengapit satu mawar */
const Sablon = () => <Adegan t={44}><Pasang n='dahan-ek' w={35} x={1} y={5} balik warna={HITAM} /><Tengah n='mawar-merah' w={30} y={1} /></Adegan>;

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
          bawah={{ open: <Adegan t={34}><Pasang n='dahan-ek' w={42} x={5} y={3} balik warna='#ffcf0a' /></Adegan>, calendar: <Sablon />, rsvp: <Sablon />, closing: <Adegan t={84}><Pasang n='mawar-merah' w={40} x={-7} y={-4} putar={-8} /><Tengah n='mawar-merah' w={58} y={-3} /></Adegan> }}
          titles={{ events: 'Catat', count: 'Hitung mundur', story: 'Ceritanya', gallery: 'Galeri', gift: 'Kirim hadiah', rsvp: 'Anda datang?', closing: 'Sampai jumpa' }}
        />
      )}
    </ThemeShell>
  );
}
