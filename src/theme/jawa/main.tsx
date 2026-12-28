'use client';

import { Alegreya, Philosopher } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './jawa.css';

const philosopher = Philosopher({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-display', preload: false });
const alegreya = Alegreya({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Gunungan wayang, separuhnya dicerminkan */
function Gunungan() {
  const half = (
    <>
      <path d='M150 6q14 60 62 118 62 74 62 130 0 50-46 58l-14 78h-64z' fill='#c9963b' />
      <path d='M150 44q12 46 50 94 50 62 50 112 0 38-42 42l-12 74h-46z' fill='#5a2f15' />
      <g fill='none' stroke='#e9c36c' strokeWidth='4' strokeLinecap='round'>
        <path d='M150 90v170M150 130q26-2 30-26M150 164q42 0 50-34M150 200q58 2 70-34M150 236q66 4 82-28' />
        <path d='M180 104q8-8 4-16M200 130q12-6 10-18M220 166q14-4 12-18M232 208q12-2 14-14' />
      </g>
      <path d='M150 262h34l12 16h-46zM150 282h40v52h-40z' fill='#e9c36c' /><path d='M150 294h22v40h-22z' fill='#7d2a1c' />
      <path d='M150 342h50l-4 20h-46z' fill='#c9963b' />
      <g fill='#a5402b'><circle cx='206' cy='106' r='6' /><circle cx='226' cy='142' r='7' /><circle cx='240' cy='190' r='7' /><circle cx='214' cy='262' r='9' /></g>
    </>
  );
  return (
    <svg className='jw-gunungan' viewBox='0 0 300 440' aria-hidden='true'>
      <path d='M147 380h6v60h-6z' fill='#2a150a' />
      <g>{half}</g><g transform='matrix(-1 0 0 1 300 0)'>{half}</g>
    </svg>
  );
}

const Batik = () => <div className='jw-batik' aria-hidden='true' />;

/** Adat Jawa: gunungan wayang diangkat, batik kawung, dan warna sogan */
export default function Jawa(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='jawa' fonts={`${philosopher.variable} ${alegreya.variable}`} openMs={1700}
      cover={(ctx) => <div className='jw-stage'><Gunungan /><CoverText ctx={ctx} /></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} hero={<Gunungan />} before={{ people: <Batik />, events: <Batik />, gift: <Batik /> }}
          titles={{ count: 'Menuju hari bahagia', rsvp: 'Mohon kabar kehadiran' }}
        />
      )}
    </ThemeShell>
  );
}
