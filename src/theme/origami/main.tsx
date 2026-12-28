'use client';

import { Jost } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './origami.css';

const jost = Jost({ subsets: ['latin'], variable: '--f-body', preload: false });

const Crane = ({ className = '' }: { className?: string }) => (
  <svg className={`or-crane ${className}`} viewBox='0 0 300 220' aria-hidden='true'>
    <path d='M150 130L96 10 118 128z' fill='#f6a396' /><path d='M150 130L96 10l72 84z' fill='#ef7b6c' />
    <path d='M150 130L222 22l-54 72z' fill='#c9523f' /><path d='M150 130l72-108-30 116z' fill='#f6a396' />
    <path d='M118 128l32 2-24 52z' fill='#c9523f' /><path d='M150 130l42 8-66 44z' fill='#ef7b6c' />
    <path d='M118 128l8 54L30 78z' fill='#e2695a' /><path d='M30 78L2 96l38-6z' fill='#2b7a78' />
    <path d='M192 138l-66 44 170-88z' fill='#f6a396' />
  </svg>
);

const Fold = () => <div className='or-fold' aria-hidden='true' />;

/** Origami: empat lipatan kertas terbuka, burung kertas terbang */
export default function Origami(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='origami' fonts={jost.variable} openMs={1500}
      cover={(ctx) => (
        <div className='or-pack'>
          <i /><i /><i /><i />
          <CoverText ctx={ctx} button='Buka lipatan'><Crane /></CoverText>
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} hero={<><Crane className='or-one' /><Crane className='or-two' /><Crane className='or-three' /></>}
          before={{ people: <Fold />, events: <Fold />, gift: <Fold /> }}
          titles={{ events: 'Waktu dan tempat', gallery: 'Lembar kenangan', gift: 'Kirim hadiah' }}
        />
      )}
    </ThemeShell>
  );
}
