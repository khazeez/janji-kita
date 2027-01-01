'use client';

import { Jost } from 'next/font/google';
import { Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Sudut, Tengah } from '../kit/Adegan';
import './origami.css';
import './varian.css';

const jost = Jost({ subsets: ['latin'], variable: '--f-body', preload: false });

const Fold = () => <Hias el='fold' className='or-fold' />;
/** Burung kertas terbang menyerong, yang merah memimpin */
const Kawanan = () => <Adegan t={58}><Tengah n='burung-kertas-merah' w={46} x={13} y={20} gerak='apung' d={-1} /><Tengah n='burung-kertas' w={25} x={-23} y={9} gerak='apung' /><Tengah n='burung-kertas' w={15} x={-39} y={1} gerak='apung' d={-2} /></Adegan>;
/** Perahu kertas berlayar beriringan */
const Perahu = () => <Adegan t={32} className='or-air'><Tengah n='perahu-kertas-2' w={34} x={18} y={3} gerak='apung' d={-1} /><Tengah n='perahu-kertas' w={17} x={-24} y={9} gerak='apung' /></Adegan>;

/** Origami: empat lipatan kertas terbuka, burung kertas terbang */
export default function Origami(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='origami' fonts={jost.variable} openMs={1500}
      cover={(ctx) => (
        <div className='or-pack'>
          <i data-latar='true' /><i data-latar='true' /><i data-latar='true' /><i data-latar='true' />
          <CoverText ctx={ctx} button='Buka lipatan'><Hias el='burung' className='or-crane'><Aset n='burung-kertas-merah' /></Hias></CoverText>
        </div>
      )}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='burung-kertas' /><Aset n='burung-kertas-merah' /></Taburan>
        <Isi
          ctx={ctx} masuk='lipat' judul='sapu' gaya={{ people: 'hadap', story: 'kartu', gallery: 'tangga', events: 'tumpuk', calendar: 'sobek', count: 'kotak' }}
          before={{
            people: <Fold />, story: <Sudut n='pesawat' w={26} x={-3} y={82} gerak='apung' />, events: <Fold />,
            count: <Sudut n='burung-lipat' w={24} x={2} y={66} sisi='kiri' gerak='apung' />, gallery: <Sudut n='kupu-kertas' w={27} x={2} y={84} putar={-14} gerak='apung' />, gift: <Fold />,
          }}
          bawah={{ hero: <Kawanan />, open: <Perahu />, rsvp: <Perahu />, closing: <Adegan t={78} className='or-air'><Tengah n='burung-kertas' w={27} x={-28} y={50} gerak='apung' /><Tengah n='burung-kertas-merah' w={17} x={-6} y={63} gerak='apung' d={-1} /><Tengah n='perahu-kertas-2' w={52} x={18} y={9} gerak='apung' /><Tengah n='perahu-hijau' w={36} x={-24} y={3} gerak='apung' d={-1.5} /></Adegan> }}
          titles={{ events: 'Waktu dan tempat', gallery: 'Lembar kenangan', gift: 'Kirim hadiah', story: 'Dari selembar kertas', closing: 'Sampai jumpa' }}
        /></>
      )}
    </ThemeShell>
  );
}
