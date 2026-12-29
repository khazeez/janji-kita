'use client';

import { Nunito, Pirata_One } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import './samudra.css';

const pirata = Pirata_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const nunito = Nunito({ subsets: ['latin'], variable: '--f-body', preload: false });

const TINTA = '#4a2814';
const PASIR = '#ecd096';

const Waves = () => <div className='sa-waves' aria-hidden='true'><i /><i /><i /></div>;
/** Kapal layar dari ukiran kayu lama, dicetak sewarna tinta */
const Kapal = () => <div className='sa-ship'><Aset n='kapal' warna={TINTA} /></div>;
/** Kerang berjajar, yang tengah paling besar */
const Kerang = () => <Adegan t={24}><Pasang n='kerang' w={12} x={11} y={2} putar={-16} warna={PASIR} /><Pasang n='kerang' w={16} x={24} y={2} putar={-8} warna={PASIR} /><Tengah n='kerang' w={21} y={2} warna={PASIR} /></Adegan>;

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
          before={{ open: <Waves />, rsvp: <Waves /> }}
          hero={<><Kapal /><Waves /></>}
          atas={{
            story: <Adegan t={48}><Tengah n='kompas' w={42} y={2} warna={TINTA} /></Adegan>,
            rsvp: <Adegan t={34}><Tengah n='jangkar' w={28} y={2} /></Adegan>,
          }}
          bawah={{
            open: <Kerang />, rsvp: <Kerang />,
            count: <Adegan t={62}><Tengah n='gurita' w={48} y={-3} gerak='apung' /></Adegan>,
            gift: <Adegan t={46}><Tengah n='peti' w={42} y={3} /></Adegan>,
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
