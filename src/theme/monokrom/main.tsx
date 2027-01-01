'use client';

import { Familjen_Grotesk } from 'next/font/google';
import { Tulis, Hias, dateParts, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './monokrom.css';

const grotesk = Familjen_Grotesk({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Angka atau tanda raksasa yang menembus sambungan; warnanya berbalik mengikuti latar */
const Raksasa = ({ children }: { children: string }) => <div className='a-sudut mo-raksasa' aria-hidden='true'><Tulis as='b' el='h-raksasa'>{children}</Tulis></div>;

/** Hitam-putih: layar terbelah, warna tulisan berbalik di garis tengah */
export default function Monokrom(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='monokrom' fonts={grotesk.variable} openMs={1100}
      cover={(ctx) => <><Hias el='kiri' latar className='mo-half' /><Hias el='kanan' latar className='mo-half mo-white' /><div className='mo-mix'><CoverText ctx={ctx} /></div></>}
    >
      {(ctx) => {
        const date = dateParts(ctx.view.events[0]?.startTime);
        return (
          <Isi
            ctx={ctx} order={['photo', 'open', 'people', 'story', 'events', 'calendar', 'gallery', 'count', 'gift', 'rsvp', 'closing']}
            masuk='samping' judul='naik' gaya={{ photo: 'penuh', people: 'penuh', story: 'nomor', gallery: 'film', events: 'jam', calendar: 'pekan', count: 'besar' }}
            before={{ open: <Raksasa>{ctx.view.isWedding ? '&' : '!'}</Raksasa>, ...(date && { events: <Raksasa>{date.dayPadded}</Raksasa>, gallery: <Raksasa>{date.monthNumber}</Raksasa>, count: <Raksasa>{date.year.slice(2)}</Raksasa> }) }}
            bawah={{ closing: <Hias el='akhir' as='b' className='mo-akhir'>{ctx.view.isWedding ? '&' : '!'}</Hias> }}
            hero={date && <Hias el='day' as='p' className='mo-day'>{date.dayPadded}</Hias>}
            titles={{ events: 'Acara', count: 'Sebentar lagi', gallery: 'Foto', gift: 'Hadiah', rsvp: 'Hadir?', story: 'Cerita', calendar: 'Tanggalnya', closing: 'Sampai jumpa' }}
          />
        );
      }}
    </ThemeShell>
  );
}
