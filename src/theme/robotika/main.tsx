'use client';

import { Baloo_2, Share_Tech_Mono } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './robotika.css';

const baloo = Baloo_2({ subsets: ['latin'], variable: '--f-body', preload: false });
const mono = Share_Tech_Mono({ weight: '400', subsets: ['latin'], variable: '--f-mono', preload: false });

const Robot = () => (
  <svg className='ro-bot' viewBox='0 0 220 250' aria-hidden='true'>
    <g stroke='#1e2a4a' strokeWidth='6' strokeLinejoin='round' strokeLinecap='round'>
      <path d='M110 38V16' /><rect x='98' y='4' width='24' height='16' rx='4' fill='#ffd45c' />
      <path d='M28 168h-14v40M192 168h14v-46' fill='none' /><path d='M4 208h20v18H4zM196 104h20v18h-20z' fill='#ffd45c' />
      <path d='M44 38h132l12 16v68l-12 14H44l-12-14V54z' fill='#f0533a' />
      <rect x='50' y='56' width='120' height='60' rx='10' fill='#1e2a4a' />
      <path d='M44 144h132v78H44z' fill='#fff6df' /><path d='M62 222h30v22H62zM128 222h30v22h-30z' fill='#f0533a' />
      <rect x='66' y='160' width='52' height='44' rx='4' fill='#7fd1b4' /><path d='M136 168h22M136 184h22M136 200h12' fill='none' />
    </g>
    <g className='ro-eyes' fill='#9ff7d6'><rect x='72' y='72' width='18' height='22' rx='3' /><rect x='130' y='72' width='18' height='22' rx='3' /></g>
    <path d='M98 102h24' stroke='#9ff7d6' strokeWidth='5' strokeLinecap='round' />
  </svg>
);

/** Teman robot dari masa depan: mainan retro berwarna cerah */
export default function Robotika(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='robotika' fonts={`${baloo.variable} ${mono.variable}`} openMs={1300}
      cover={(ctx) => <div className='ro-lab'><div className='ro-iris' aria-hidden='true' /><CoverText ctx={ctx} button='Nyalakan robot'><Robot /></CoverText></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'count', 'people', 'photo', 'events', 'gallery', 'gift', 'rsvp']} hero={<Robot />}
          titles={{ events: 'Titik temu', count: 'Baterai penuh dalam', gallery: 'Rekaman memori', gift: 'Slot hadiah', rsvp: 'Kirim sinyal' }}
        />
      )}
    </ThemeShell>
  );
}
