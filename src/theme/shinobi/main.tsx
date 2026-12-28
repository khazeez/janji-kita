'use client';

import { Bowlby_One, Kumbh_Sans } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './shinobi.css';

const bowlby = Bowlby_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const kumbh = Kumbh_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

const Star = () => (
  <svg className='sh-star' viewBox='-50 -50 100 100' aria-hidden='true'>
    <path d='M0-48L12-12 48 0 12 12 0 48-12 12-48 0-12-12zM0-8a8 8 0 100 16 8 8 0 000-16z' fill='currentColor' fillRule='evenodd' />
  </svg>
);

function Night() {
  return (
    <svg className='s-art' viewBox='0 0 375 740' preserveAspectRatio='xMidYMax slice' aria-hidden='true'>
      <rect width='375' height='740' fill='#15173a' />
      <circle cx='187' cy='285' r='178' fill='#f3e3bd' />
      <g fill='#e0cb9c'><circle cx='110' cy='200' r='22' /><circle cx='262' cy='352' r='34' /><circle cx='286' cy='206' r='12' /></g>
      <path d='M0 560q90-60 190-20t185-30v230H0z' fill='#2a2c5e' />
      <g fill='#0b0c20'>
        <path d='M-20 640q70-10 96-56 26 46 96 56l-12 16H-8zM10 656h134v84H10zM36 584q30-8 40-30 10 22 40 30z' />
        <path d='M196 676q76-10 104-66 28 56 104 66l-12 18H208zM226 694h150v46H226zM258 612q32-8 42-32 10 24 42 32z' />
      </g>
      <g fill='#ffb23e'><path d='M34 676h22v26H34zM98 676h22v26H98zM256 710h26v30h-26z' /></g>
    </svg>
  );
}

const Slash = () => <div className='sh-slash' aria-hidden='true' />;

/** Malam ninja: bulan besar di atas atap, layar terbelah satu tebasan */
export default function Shinobi(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='shinobi' fonts={`${bowlby.variable} ${kumbh.variable}`} openMs={1300}
      cover={(ctx) => (
        <>
          <div className='sh-half'><Night /></div>
          <div className='sh-half sh-low'><Night /></div>
          <Slash />
          <CoverText ctx={ctx} button='Buka pesan rahasia'><Star /></CoverText>
        </>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'events', 'count', 'gallery', 'gift', 'rsvp']}
          hero={<Night />} before={{ events: <Slash />, gift: <Slash /> }}
          titles={{ events: 'Misi utama', count: 'Waktu tersisa', gallery: 'Jejak kami', gift: 'Kirim bekal', rsvp: 'Terima misi ini?' }}
        />
      )}
    </ThemeShell>
  );
}
