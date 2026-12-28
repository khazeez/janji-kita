'use client';

import { Nunito, Pirata_One } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './samudra.css';

const pirata = Pirata_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const nunito = Nunito({ subsets: ['latin'], variable: '--f-body', preload: false });

function Ship() {
  return (
    <svg className='sa-ship' viewBox='0 0 240 230' aria-hidden='true'>
      <path d='M118 14v150M62 52v106M176 60v98' stroke='#5a2e17' strokeWidth='6' />
      <path d='M118 12l34 9-34 10z' fill='#d9482b' />
      <path d='M88 38q34 10 62 0 12 32 0 58-30 12-62 0 12-28 0-58z' fill='#fdf3d8' />
      <path d='M84 102q36 10 70 0 10 24 0 44-34 10-70 0 10-20 0-44z' fill='#f6dca4' />
      <path d='M42 64q22 8 40 0 8 38 0 74-20 8-40 0 8-36 0-74zM158 70q20 8 38 0 8 34 0 68-18 8-38 0 8-34 0-68z' fill='#fdf3d8' />
      <path d='M119 56l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z' fill='#d9482b' />
      <path d='M14 150l28 12h150l36-22q-4 62-46 74H66Q26 200 14 150z' fill='#8a4a24' />
      <path d='M20 168q90 20 200-8' stroke='#ffc845' strokeWidth='6' fill='none' />
      <g fill='#ffc845'><circle cx='80' cy='192' r='6' /><circle cx='112' cy='194' r='6' /><circle cx='144' cy='193' r='6' /></g>
    </svg>
  );
}

const Waves = () => <div className='sa-waves' aria-hidden='true'><i /><i /><i /></div>;

/** Petualangan bajak laut: kapal layar, ombak, dan peta perjalanan */
export default function Samudra(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='samudra' fonts={`${pirata.variable} ${nunito.variable}`} openMs={1700}
      cover={(ctx) => <div className='sa-sky'><Ship /><Waves /><CoverText ctx={ctx} button='Angkat jangkar' /></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'photo', 'people', 'count', 'events', 'gallery', 'gift', 'rsvp']}
          hero={<><Ship /><Waves /></>}
          titles={{ events: 'Peta perjalanan', count: 'Kapal berlabuh dalam', gallery: 'Catatan pelayaran', gift: 'Peti hadiah', rsvp: 'Ikut berlayar?' }}
        />
      )}
    </ThemeShell>
  );
}
