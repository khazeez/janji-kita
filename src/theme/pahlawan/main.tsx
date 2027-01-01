'use client';

import { Bangers, Comic_Neue } from 'next/font/google';
import { Tulis, Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import Adegan, { Tengah } from '../kit/Adegan';
import './pahlawan.css';

const bangers = Bangers({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const comic = Comic_Neue({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

/** Dua pahlawan rekaan berlari saling mendekat */
const Heroes = ({ t = 66, w = 46 }: { t?: number; w?: number }) => (
  <Adegan t={t}><Tengah n='pahlawan' w={w} x={-(w / 2 + 1)} y={2} balik gerak='apung' /><Tengah n='pahlawan-merah' w={w} x={w / 2 + 1} y={2} gerak='apung' d={-1.5} /></Adegan>
);
const Boom = ({ children }: { children: string }) => <Tulis el='h-boom' className='pa-boom' aria-hidden='true'>{children}</Tulis>;

/** Komik pahlawan super rekaan: panel tebal, titik cetak, dan ledakan tulisan */
export default function Pahlawan(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='pahlawan' fonts={`${bangers.variable} ${comic.variable}`} openMs={1100}
      cover={(ctx) => <div className='pa-page' data-latar='true'><Hias el='sinar' latar className='pa-rays' /><div className='pa-duo'><Heroes /></div><CoverText ctx={ctx} button='Mulai aksi' /><Hias el='kilat' className='pa-flash' /></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'count', 'events', 'calendar', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='zoom' judul='cap' gaya={{ people: 'kartu', story: 'kartu', gallery: 'kipas', events: 'jam', calendar: 'sobek', count: 'kotak' }}
          hias={{ people: <Hias el='sinar' latar className='pa-rays' />, story: <Hias el='sinar' latar className='pa-rays' /> }}
          hero={<Hias el='sinar' latar className='pa-rays' />}
          before={{ people: <Boom>Kenalan!</Boom>, story: <Boom>Awalnya...</Boom>, events: <Boom>Catat!</Boom>, gallery: <Boom>Jepret!</Boom>, rsvp: <Boom>Ayo!</Boom> }}
          atas={{ calendar: <Adegan t={46}><Tengah n='kota' w={108} y={0} warna='#170a3d' /><Tengah n='roket' w={25} x={20} y={9} gerak='apung' /></Adegan> }}
          bawah={{ hero: <Heroes />, count: <Heroes t={44} w={31} />, closing: <Heroes t={70} w={47} /> }}
          titles={{ story: 'Asal mula', closing: 'Bersambung...', events: 'Markas pertemuan', count: 'Aksi dimulai dalam', gallery: 'Edisi spesial', gift: 'Kirim hadiah', rsvp: 'Gabung dengan kami?' }}
        />
      )}
    </ThemeShell>
  );
}
