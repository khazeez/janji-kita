'use client';

import { Amiri, Readex_Pro } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './islami.css';

const amiri = Amiri({ weight: '700', subsets: ['latin', 'arabic'], variable: '--f-display', preload: false });
const readex = Readex_Pro({ subsets: ['latin'], variable: '--f-body', preload: false });

const Bismillah = () => <p className='is-bismillah' lang='ar' dir='rtl'>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>;

const Arch = () => (
  <svg className='is-arch' viewBox='0 0 375 200' preserveAspectRatio='none' aria-hidden='true'>
    <path d='M0 0h375v200h-22q0-104-80-140-56-24-86-54-30 30-86 54-79 36-79 140H0z' fill='#0b5f68' />
    <path d='M22 200q0-104 79-140 56-24 86-54 30 30 86 54 80 36 80 140' fill='none' stroke='#e2b75a' strokeWidth='4' />
  </svg>
);

/** Islami: pintu mihrab berubin bintang yang terbuka */
export default function Islami(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='islami' fonts={`${amiri.variable} ${readex.variable}`} openMs={1600}
      cover={(ctx) => (
        <div className='is-gate'>
          <div className='is-door' aria-hidden='true' /><div className='is-door is-right' aria-hidden='true' />
          <CoverText ctx={ctx} button='Buka pintu'><Bismillah /></CoverText>
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} hero={<><Arch /><Bismillah /></>} before={{ events: <div className='is-tile' aria-hidden='true' />, gift: <div className='is-tile' aria-hidden='true' /> }}
          titles={{ events: 'Waktu dan tempat', count: 'Insya Allah dalam', rsvp: 'Konfirmasi kehadiran' }}
        />
      )}
    </ThemeShell>
  );
}
