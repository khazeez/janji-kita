'use client';

import { Kaushan_Script, Libre_Caslon_Text } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './gulungan.css';

const kaushan = Kaushan_Script({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const caslon = Libre_Caslon_Text({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

const Enso = () => (
  <svg className='gu-enso' viewBox='0 0 300 300' aria-hidden='true'>
    <g fill='none' stroke='#1d1a16' strokeLinecap='round'>
      <path d='M212 42A124 124 0 1 0 262 104' strokeWidth='20' />
      <path d='M204 34A132 132 0 0 0 26 190' strokeWidth='5' opacity='.6' />
      <path d='M60 236a118 118 0 0 0 190-20' strokeWidth='7' opacity='.45' />
    </g>
  </svg>
);

const Mountains = () => (
  <svg className='gu-hills' viewBox='0 0 375 190' preserveAspectRatio='none' aria-hidden='true'>
    <path d='M0 120q50-20 90-86 14-20 30 0 50 70 110 74 40-50 60-52 24 0 85 70v64H0z' fill='#1d1a16' opacity='.14' />
    <path d='M0 156q70-10 120-52 14-10 28 0 60 50 130 44 50-30 97-20v62H0z' fill='#1d1a16' opacity='.3' />
  </svg>
);

/** Gulungan pesan ninja: kertas washi terbuka di antara dua batang kayu */
export default function Gulungan(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='gulungan' fonts={`${kaushan.variable} ${caslon.variable}`} openMs={1700}
      cover={(ctx) => (
        <div className='gu-table'>
          <div className='gu-sheet' aria-hidden='true' />
          <div className='gu-rod' aria-hidden='true' /><div className='gu-rod gu-bottom' aria-hidden='true' />
          <CoverText ctx={ctx} button='Buka gulungan' />
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} hero={<><Enso /><Mountains /></>} before={{ events: <Mountains />, rsvp: <Mountains /> }}
          titles={{ events: 'Isi pesan', count: 'Matahari terbit lagi dalam', gallery: 'Lukisan kenangan', gift: 'Titip hadiah', rsvp: 'Kirim balasan' }}
        />
      )}
    </ThemeShell>
  );
}
