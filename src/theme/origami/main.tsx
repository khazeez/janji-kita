'use client';

import { Jost } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import './origami.css';

const jost = Jost({ subsets: ['latin'], variable: '--f-body', preload: false });

const Fold = () => <div className='or-fold' aria-hidden='true' />;
/** Burung kertas terbang membentuk formasi, pemimpinnya di tengah */
const Kawanan = () => <Adegan t={46}><Pasang n='burung-kertas' w={21} x={5} y={4} gerak='apung' /><Tengah n='burung-kertas-merah' w={44} y={14} gerak='apung' d={-1} /></Adegan>;
/** Perahu kertas berlayar beriringan */
const Perahu = () => <Adegan t={32} className='or-air'><Pasang n='perahu-kertas' w={22} x={7} y={4} gerak='apung' /><Tengah n='perahu-kertas-2' w={32} y={3} gerak='apung' d={-1} /></Adegan>;

/** Origami: empat lipatan kertas terbuka, burung kertas terbang */
export default function Origami(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='origami' fonts={jost.variable} openMs={1500}
      cover={(ctx) => (
        <div className='or-pack'>
          <i /><i /><i /><i />
          <CoverText ctx={ctx} button='Buka lipatan'><div className='or-crane'><Aset n='burung-kertas-merah' /></div></CoverText>
        </div>
      )}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='burung-kertas' /><Aset n='burung-kertas-merah' /></Taburan>
        <Isi
          ctx={ctx} masuk='lipat' gaya={{ people: 'hadap', story: 'kartu', gallery: 'tangga' }}
          before={{ people: <Fold />, events: <Fold />, gift: <Fold /> }}
          atas={{ calendar: <Adegan t={40}><Pasang n='burung-lipat' w={24} x={22} y={2} balik /></Adegan> }}
          bawah={{ hero: <Kawanan />, open: <Perahu />, count: <Kawanan />, rsvp: <Perahu />, closing: <Adegan t={78} className='or-air'><Pasang n='burung-kertas' w={26} x={5} y={48} gerak='apung' /><Tengah n='perahu-kertas-2' w={58} y={5} gerak='apung' /></Adegan> }}
          titles={{ events: 'Waktu dan tempat', gallery: 'Lembar kenangan', gift: 'Kirim hadiah', story: 'Dari selembar kertas', closing: 'Sampai jumpa' }}
        /></>
      )}
    </ThemeShell>
  );
}
