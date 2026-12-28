'use client';

import { Gloock, Hanken_Grotesk } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './lorong.css';

const gloock = Gloock({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Dinding berlubang gapura, dari yang terjauh. Seukuran layar saja supaya hemat memori. */
const WALLS = ['#f28f6a', '#cb5e68', '#8d3a6b', '#54255e', '#2a1540'];
const Tunnel = () => <div className='lr-tunnel' aria-hidden='true'><div>{WALLS.map((color) => <svg key={color} viewBox='0 0 100 200' preserveAspectRatio='none'><path fillRule='evenodd' d='M0 0h100v200H0zM6 200V62Q6 16 50 14q44 2 44 48v138z' fill={color} /></svg>)}</div></div>;

/** Zoom 3D: kamera menembus lorong gapura, lalu tiap bagian mendekat saat digulir */
export default function Lorong(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='lorong' fonts={`${gloock.variable} ${hanken.variable}`} openMs={1900}
      cover={(ctx) => <><Tunnel /><CoverText ctx={ctx} button='Masuk' /></>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} hero={<Tunnel />} order={['open', 'people', 'photo', 'events', 'count', 'gallery', 'gift', 'rsvp']}
          titles={{ events: 'Kita bertemu di sini', count: 'Semakin dekat', gallery: 'Lebih dekat lagi' }}
        />
      )}
    </ThemeShell>
  );
}
