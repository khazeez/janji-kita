'use client';

import { Mukta, Yatra_One } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './hindu.css';

const yatra = Yatra_One({ weight: '400', subsets: ['latin', 'devanagari'], variable: '--f-display', preload: false });
const mukta = Mukta({ weight: ['400', '600'], subsets: ['latin'], variable: '--f-body', preload: false });

const ring = (count: number, d: string, fill: string, offset = 0) =>
  Array.from({ length: count }, (_, i) => <path key={i} transform={`rotate(${offset + (i * 360) / count})`} d={d} fill={fill} />);

/** Teratai mandala; tiap lapis berputar dan mekar terpisah */
const Mandala = () => (
  <div className='hi-mandala' aria-hidden='true'>
    <svg viewBox='-150 -150 300 300'>{ring(16, 'M0-60C-26-92-16-126 0-146 16-126 26-92 0-60z', '#c2185b')}{ring(16, 'M0-70C-12-90-8-112 0-126 8-112 12-90 0-70z', '#f48a1f')}</svg>
    <svg viewBox='-150 -150 300 300'>{ring(12, 'M0-34C-24-60-16-90 0-108 16-90 24-60 0-34z', '#f7a928', 15)}{ring(12, 'M0-44C-10-62-8-80 0-92 8-80 10-62 0-44z', '#fff0c9', 15)}</svg>
    <svg viewBox='-150 -150 300 300'>{ring(8, 'M0-8C-22-28-16-54 0-70 16-54 22-28 0-8z', '#d6246e')}<circle r='26' fill='#fff0c9' /></svg>
  </div>
);

const Om = () => <p className='hi-om' lang='sa' aria-label='Om'>ॐ</p>;
const Garland = () => <div className='hi-garland' aria-hidden='true' />;

/** Hindu: mandala teratai yang mekar dan untaian bunga marigold */
export default function Hindu(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='hindu' fonts={`${yatra.variable} ${mukta.variable}`} openMs={1500}
      cover={(ctx) => <div className='hi-room'><Garland /><Mandala /><CoverText ctx={ctx}><Om /></CoverText></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} salam='Om Swastiastu,' hero={<><Garland /><Mandala /></>}
          before={{ people: <Garland />, events: <Garland />, gift: <Garland /> }}
          titles={{ events: 'Rangkaian upacara', rsvp: 'Kehadiran Anda' }}
        />
      )}
    </ThemeShell>
  );
}
