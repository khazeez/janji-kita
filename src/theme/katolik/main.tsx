'use client';

import { Grenze_Gotisch, Spectral } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './katolik.css';

const grenze = Grenze_Gotisch({ subsets: ['latin'], variable: '--f-display', preload: false });
const spectral = Spectral({ weight: ['400', '600'], subsets: ['latin'], variable: '--f-body', preload: false });

const JEWELS = ['#b3203a', '#1f5fae', '#e3a02b', '#2a7d57', '#6a3a9c', '#1f5fae'];
const spokes = Array.from({ length: 12 }, (_, i) => i);

/** Jendela mawar kaca patri dengan salib di tengah */
const Rose = () => (
  <svg className='ka-rose' viewBox='-150 -150 300 300' aria-hidden='true'>
    <circle r='148' fill='#1a1c33' />
    <g stroke='#1a1c33' strokeWidth='5' strokeLinejoin='round'>
      {spokes.map((i) => <path key={i} transform={`rotate(${i * 30})`} d='M0-52L-27-101A28 28 0 0127-101z' fill={JEWELS[i % 6]} />)}
      {spokes.map((i) => <circle key={i} transform={`rotate(${i * 30 + 15})`} cy='-122' r='17' fill={JEWELS[(i + 2) % 6]} />)}
      {spokes.map((i) => <path key={i} transform={`rotate(${i * 30 + 15})`} d='M0-56l9 20-9 14-9-14z' fill='#f4d58a' />)}
      <circle r='46' fill='#f7e6b5' />
    </g>
    <path d='M-6-34H6v22h18V0H6v36H-6V0h-18v-12H-6z' fill='#8c1c33' />
  </svg>
);

const Glass = () => <div className='ka-glass' aria-hidden='true' />;

/** Katolik: jendela mawar kaca patri dan lengkung gotik katedral */
export default function Katolik(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='katolik' fonts={`${grenze.variable} ${spectral.variable}`} openMs={1500}
      cover={(ctx) => <div className='ka-nave'><Rose /><CoverText ctx={ctx} /></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} salam='Salam damai sejahtera,' hero={<Rose />} before={{ people: <Glass />, events: <Glass />, gift: <Glass /> }}
          titles={{ events: 'Perayaan kami', gift: 'Tanda kasih', rsvp: 'Kehadiran Anda' }}
        />
      )}
    </ThemeShell>
  );
}
