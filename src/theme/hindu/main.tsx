'use client';

import { Mukta, Yatra_One } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah, Untaian } from '../kit/Adegan';
import './hindu.css';

const yatra = Yatra_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const mukta = Mukta({ weight: ['400', '600'], subsets: ['latin'], variable: '--f-body', preload: false });

/** Juluran marigold di seluruh lebar halaman */
const Marigold = () => <Adegan t={17} className='hi-marigold'><Untaian bunga={['marigold', 'marigold-jingga']} w={7} dalam={11} /></Adegan>;

/** Hindu: sepasang merak, bunga delima, dan untaian marigold */
export default function Hindu(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='hindu' fonts={`${yatra.variable} ${mukta.variable}`} openMs={1500}
      cover={(ctx) => <div className='hi-room'><Marigold /><div className='hi-merak'><Aset n='merak-kipas' /></div><CoverText ctx={ctx} /></div>}
    >
      {(ctx) => (
        <><Taburan><Aset n='marigold' /><Aset n='marigold-jingga' /></Taburan>
        <Isi
          ctx={ctx} salam='Om Swastiastu,' order={['open', 'people', 'photo', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='zoom' gaya={{ people: 'hadap', story: 'kartu', gallery: 'rapat' }}
          atas={{ hero: <Marigold />, people: <Marigold />, story: <Marigold />, count: <Marigold /> }}
          bawah={{
            hero: <Adegan t={74}><Pasang n='merak' w={44} x={5} y={1} /></Adegan>,
            open: <Adegan t={50}><Tengah n='merak-kipas' w={36} y={3} /><Pasang n='delima' w={27} x={1} y={1} putar={-6} /></Adegan>,
            calendar: <Adegan t={46}><Pasang n='delima' w={29} x={2} putar={5} /></Adegan>,
            rsvp: <Adegan t={46}><Pasang n='delima' w={29} x={2} putar={5} /></Adegan>,
            closing: (
              <Adegan t={98} className='hi-surya'>
                {ctx.view.isWedding ? <Tengah n='sejoli-berdiri' w={54} y={3} warna='#4a0724' /> : <Tengah n='merak-kipas' w={52} y={3} />}
                <Pasang n='delima' w={34} x={-5} y={-3} putar={8} />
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
