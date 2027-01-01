'use client';

import { Nunito, Pirata_One } from 'next/font/google';
import { Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Sudut, Tengah } from '../kit/Adegan';
import './samudra.css';

const pirata = Pirata_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const nunito = Nunito({ subsets: ['latin'], variable: '--f-body', preload: false });

const TINTA = '#4a2814';
const PASIR = '#ecd096';

const Waves = () => <Hias el='waves' className='sa-waves'><i /><i /><i /></Hias>;
/** Kapal layar dari ukiran kayu lama, dicetak sewarna tinta */
const Kapal = () => <Hias el='kapal' className='sa-ship'><Aset n='kapal' warna={TINTA} /></Hias>;
/** Petualangan laut: kapal layar, ombak, dan peta perjalanan */
export default function Samudra(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='samudra' fonts={`${pirata.variable} ${nunito.variable}`} openMs={1700}
      cover={(ctx) => <div className='sa-sky' data-latar='true'><Kapal /><Waves /><CoverText ctx={ctx} button='Angkat jangkar' /></div>}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='merpati' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'count', 'events', 'calendar', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='putar' judul='sapu' gaya={{ people: 'hadap', story: 'garis', gallery: 'kipas', calendar: 'sobek', count: 'lingkar' }}
          before={{
            open: <Waves />, people: <Sudut n='penyu' w={32} x={6} y={64} gerak='apung' />,
            story: <Sudut n='kompas' w={46} x={19} y={34} warna={TINTA} />, events: <Sudut n='gurita' w={34} x={9} y={56} gerak='apung' />,
            gift: <Sudut n='kemudi' w={34} x={14} y={58} sisi='kiri' gerak='putar' />, gallery: <Sudut n='beo' w={27} x={2} y={76} />, rsvp: <Waves />,
          }}
          hero={<><Kapal /><Waves /></>}
          atas={{
            rsvp: <Adegan t={24}><Tengah n='jangkar' w={19} y={2} gerak='ayun' /></Adegan>,
          }}
          bawah={{
            gift: <Adegan t={34}><Tengah n='koral-biru' w={19} x={-37} y={0} /><Tengah n='koral-merah' w={13} x={-23} y={0} /><Tengah n='badut' w={15} x={-6} y={15} gerak='apung' /><Tengah n='peti' w={31} x={26} y={2} /></Adegan>,
            closing: (
              <Adegan t={104} className='sa-pulau'>
                <Tengah n='kapal' w={56} y={24} warna={TINTA} gerak='apung' />
                <Pasang n='kelapa' w={42} x={-9} y={9} balik />
              </Adegan>
            ),
          }}
          titles={{ story: 'Catatan pelayaran', closing: 'Sampai jumpa di darat', events: 'Peta perjalanan', count: 'Kapal berlabuh dalam', gallery: 'Potret di geladak', gift: 'Peti hadiah', rsvp: 'Ikut berlayar?' }}
        /></>
      )}
    </ThemeShell>
  );
}
