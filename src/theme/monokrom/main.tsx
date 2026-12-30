'use client';

import { Familjen_Grotesk } from 'next/font/google';
import { dateParts, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './monokrom.css';

const grotesk = Familjen_Grotesk({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Angka atau tanda raksasa yang menembus sambungan; warnanya berbalik mengikuti latar */
const Raksasa = ({ children }: { children: string }) => <div className='a-sudut mo-raksasa' aria-hidden='true'><b>{children}</b></div>;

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
            before={{ open: <Raksasa>{ctx.view.isWedding ? '&' : '!'}</Raksasa>, ...(date && { events: <Raksasa>{date.dayPadded}</Raksasa>, gallery: <Raksasa>{date.monthNumber}</Raksasa>, count: <Raksasa>{date.year.slice(2)}</Raksasa> }) }}
            bawah={{ closing: <b className='mo-akhir' aria-hidden='true'>{ctx.view.isWedding ? '&' : '!'}</b> }}
            hero={date && <p className='mo-day' aria-hidden='true'>{date.dayPadded}</p>}
            titles={{ events: 'Acara', count: 'Sebentar lagi', gallery: 'Foto', gift: 'Hadiah', rsvp: 'Hadir?', story: 'Cerita', calendar: 'Tanggalnya', closing: 'Sampai jumpa' }}
          />
        );
      }}
    </ThemeShell>
  );
}
