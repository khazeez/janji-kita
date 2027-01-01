'use client';

import { Anton, Archivo } from 'next/font/google';
import { El, TombolTema, dateParts, GuestGreeting, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Sudut, Tengah } from '../kit/Adegan';
import Isi, { Title } from '../kit/Isi';
import './poster.css';
import './varian.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const archivo = Archivo({ subsets: ['latin'], variable: '--f-body', preload: false });

function BigDate({ iso }: { iso?: string }) {
  const date = dateParts(iso);
  if (!date) return null;
  return (
    <El el='tanggal-besar' className='po-date'>
      <span className='sr-only'>{date.day} {date.month} {date.year}</span>
      <span aria-hidden='true'>{date.dayPadded}</span>
      <span aria-hidden='true'>{date.monthNumber}</span>
    </El>
  );
}

const HITAM = '#131313';
/** Tegas: kuning-hitam dengan tanggal sebesar poster konser */
export default function Poster(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='poster' fonts={`${anton.variable} ${archivo.variable}`} openMs={700}
      cover={(ctx) => (
        <div className='po-cover' data-latar='true'>
          <BigDate iso={ctx.view.events[0]?.startTime} />
          <Title ctx={ctx} />
          <div>
            <GuestGreeting name={ctx.guestName} />
            <TombolTema onClick={ctx.open}>Buka undangan</TombolTema>
          </div>
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['photo', 'open', 'people', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='samping' judul='sapu' gaya={{ photo: 'penuh', people: 'penuh', story: 'nomor', gallery: 'tumpuk', events: 'angka', calendar: 'pekan', count: 'besar' }}
          hero={<BigDate iso={ctx.view.events[0]?.startTime} />}
          before={{
            people: <Sudut n='piringan' w={44} x={18} y={46} gerak='putar' />, events: <Sudut n='mikrofon' w={25} x={2} y={70} putar={12} />,
            gallery: <Sudut n='kaset' w={34} x={6} y={58} putar={-10} />, rsvp: <Sudut n='piringan' w={38} x={15} y={62} sisi='kiri' gerak='putar' />,
          }}
          bawah={{ closing: <Adegan t={116}><Tengah n='piringan' w={96} x={18} y={-20} gerak='putar' /><Tengah n='mikrofon' w={46} x={-22} y={2} /></Adegan> }}
          titles={{ events: 'Catat', count: 'Hitung mundur', story: 'Ceritanya', gallery: 'Galeri', gift: 'Kirim hadiah', rsvp: 'Anda datang?', closing: 'Sampai jumpa' }}
        />
      )}
    </ThemeShell>
  );
}
