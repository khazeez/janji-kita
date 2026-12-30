'use client';

import { Nunito, Pirata_One } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Sudut, Tengah } from '../kit/Adegan';
import './samudra.css';

const pirata = Pirata_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const nunito = Nunito({ subsets: ['latin'], variable: '--f-body', preload: false });

const TINTA = '#4a2814';
const PASIR = '#ecd096';

const Waves = () => <div className='sa-waves' aria-hidden='true'><i /><i /><i /></div>;
/** Kapal layar dari ukiran kayu lama, dicetak sewarna tinta */
const Kapal = () => <div className='sa-ship'><Aset n='kapal' warna={TINTA} /></div>;
/** Petualangan laut: kapal layar, ombak, dan peta perjalanan */
export default function Samudra(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='samudra' fonts={`${pirata.variable} ${nunito.variable}`} openMs={1700}
      cover={(ctx) => <div className='sa-sky'><Kapal /><Waves /><CoverText ctx={ctx} button='Angkat jangkar' /></div>}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='merpati' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'count', 'events', 'calendar', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' gaya={{ people: 'hadap', story: 'garis', gallery: 'kipas' }}
          before={{
            open: <Waves />, people: <Sudut n='kerang' w={27} x={6} y={62} putar={-24} warna={PASIR} />,
            story: <Sudut n='kompas' w={46} x={19} y={34} warna={TINTA} />, events: <Sudut n='gurita' w={34} x={9} y={56} gerak='apung' />,
            gallery: <Sudut n='kerang' w={25} x={5} y={60} sisi='kiri' putar={-20} warna='#d9824a' />, rsvp: <Waves />,
          }}
          hero={<><Kapal /><Waves /></>}
          atas={{
            rsvp: <Adegan t={24}><Tengah n='jangkar' w={19} y={2} gerak='ayun' /></Adegan>,
          }}
          bawah={{
            gift: <Adegan t={34}><Tengah n='peti' w={34} x={24} y={7} /></Adegan>,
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
