'use client';

import { Mukta, Yatra_One } from 'next/font/google';
import { Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Semat, Sudut, Tengah, Untaian } from '../kit/Adegan';
import './hindu.css';
import './varian.css';

const yatra = Yatra_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const mukta = Mukta({ weight: ['400', '600'], subsets: ['latin'], variable: '--f-body', preload: false });

/** Juluran marigold di seluruh lebar halaman */
const Marigold = () => <Adegan t={17} className='hi-marigold'><Untaian bunga={['marigold', 'marigold-jingga']} w={7} dalam={11} /></Adegan>;

/** Hindu: sepasang merak, bunga delima, dan untaian marigold */
export default function Hindu(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='hindu' fonts={`${yatra.variable} ${mukta.variable}`} openMs={1500}
      cover={(ctx) => <div className='hi-room' data-latar='true'><Marigold /><Hias el='merak' className='hi-merak'><Aset n='merak-kipas' /></Hias><CoverText ctx={ctx} /></div>}
    >
      {(ctx) => (
        <><Taburan><Aset n='marigold' /><Aset n='marigold-jingga' /></Taburan>
        <Isi
          ctx={ctx} salam='Om Swastiastu,' order={['open', 'people', 'photo', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='zoom' judul='naik' gaya={{ people: 'hadap', story: 'kelok', gallery: 'film', events: 'jam', calendar: 'pekan', count: 'lingkar' }} semat={<Semat n='semat-hindu' />}
          before={{
            people: <Sudut n='sisi-hindu' w={24} />, quote: <Sudut n='sisi-hindu-2' w={24} sisi='kiri' />, events: <Sudut n='sisi-hindu' w={24} />,
            calendar: <Sudut n='sisi-hindu-2' w={24} sisi='kiri' />, gift: <Sudut n='sisi-hindu' w={24} />,
          }}
          atas={{ hero: <Marigold />, count: <Marigold /> }}
          bawah={{
            hero: <Adegan t={76}><Pasang n='merak' w={48} x={2} y={0} /></Adegan>,
            closing: (
              <Adegan t={98} className='hi-surya'>
                {ctx.view.isWedding ? <Tengah n='sejoli-berdiri' w={54} y={3} warna='#4a0724' /> : <Tengah n='merak-kipas' w={52} y={3} />}
                <Pasang n='buket-hindu' w={42} jungkir balik />
              </Adegan>
            ),
          }}
          quote={{ text: 'Semoga kalian tidak terpisahkan, mencapai usia penuh, dan bersukacita di rumah sendiri bersama anak dan cucu.', source: 'Rgveda X.85.42' }}
          titles={{ story: 'Dari pandang pertama', closing: 'Sampai jumpa', events: 'Rangkaian upacara', rsvp: 'Kehadiran Anda' }}
        /></>
      )}
    </ThemeShell>
  );
}
