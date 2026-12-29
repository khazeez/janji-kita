'use client';

import { Familjen_Grotesk } from 'next/font/google';
import { dateParts, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import Adegan, { Pasang, Tengah } from '../kit/Adegan';
import './monokrom.css';

const grotesk = Familjen_Grotesk({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Hitam-putih: layar terbelah, warna tulisan berbalik di garis tengah */
export default function Monokrom(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='monokrom' fonts={grotesk.variable} openMs={1100}
      cover={(ctx) => <><div className='mo-half' /><div className='mo-half mo-white' /><div className='mo-mix'><CoverText ctx={ctx} /></div></>}
    >
      {(ctx) => {
        const date = dateParts(ctx.view.events[0]?.startTime);
        return (
          <Isi
            ctx={ctx} order={['photo', 'open', 'people', 'story', 'events', 'calendar', 'gallery', 'count', 'gift', 'rsvp', 'closing']}
            masuk='samping' gaya={{ story: 'nomor', gallery: 'rapat' }}
            bawah={{ open: <Adegan t={58}><Tengah n='mawar-merah' w={40} y={1} /></Adegan>, closing: <Adegan t={86}><Pasang n='mawar-merah' w={40} x={-12} y={-2} putar={-6} /><Tengah n='mawar-merah' w={58} y={2} /></Adegan> }}
            hero={date && <p className='mo-day' aria-hidden='true'>{date.dayPadded}</p>}
            titles={{ events: 'Acara', count: 'Sebentar lagi', gallery: 'Foto', gift: 'Hadiah', rsvp: 'Hadir?', story: 'Cerita', calendar: 'Tanggalnya', closing: 'Sampai jumpa' }}
          />
        );
      }}
    </ThemeShell>
  );
}
