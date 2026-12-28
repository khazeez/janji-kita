'use client';

import { Gilda_Display, Karla } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './bali.css';

const gilda = Gilda_Display({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const karla = Karla({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Separuh candi bentar; sisi lurusnya menghadap celah */
const Gate = ({ right = false }: { right?: boolean }) => (
  <svg className={`ba-gate ${right ? 'ba-right' : ''}`} viewBox='0 0 180 520' aria-hidden='true'>
    <path d='M180 0v520H0v-70h16v-60h14v-70h14v-62h16v-58h16v-56h18v-50h20v-42h22V28h22z' fill='#8f4125' />
    <path d='M180 52v468h-52V390h12V270h12V160h14V86z' fill='#b8603a' />
    <g fill='#59534c'><path d='M0 442h180v14H0zM12 382h168v12H12zM26 314h154v12H26zM40 252h140v11H40zM56 194h124v11H56zM72 138h108v10H72zM90 90h90v9H90z' /></g>
    <g fill='#e9b44c'><path d='M150 412l14 18-14 18-14-18zM154 344l11 15-11 15-11-15zM158 284l9 12-9 12-9-12zM162 226l7 10-7 10-7-10z' /></g>
    <g fill='#59534c'><path d='M0 450q-2-24 16-30v30zM16 390q-2-24 14-28v28zM30 320q-2-22 14-26v26zM44 258q-2-22 16-26v26zM60 200q-2-20 16-24v24z' /></g>
  </svg>
);

const Frangipani = ({ className = '' }: { className?: string }) => (
  <svg className={`ba-flower ${className}`} viewBox='-50 -50 100 100' aria-hidden='true'>
    {[0, 72, 144, 216, 288].map((r) => <path key={r} transform={`rotate(${r})`} d='M0 0C-26-14-22-46 2-47 24-42 20-14 0 0z' fill='#fffaf0' stroke='#e8dcc0' />)}
    {[0, 72, 144, 216, 288].map((r) => <path key={r} transform={`rotate(${r})`} d='M0 0C-9-8-8-22 1-25 9-20 8-8 0 0z' fill='#f6c23c' />)}
  </svg>
);

const Poleng = () => <div className='ba-poleng' aria-hidden='true' />;

/** Adat Bali: candi bentar terbuka, bunga kamboja, dan kain poleng */
export default function Bali(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='bali' fonts={`${gilda.variable} ${karla.variable}`} openMs={1700}
      cover={(ctx) => (
        <div className='ba-sky'>
          <CoverText ctx={ctx} button='Masuk'><Frangipani /></CoverText>
          <Gate /><Gate right /><Poleng />
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} salam='Om Swastiastu,' order={['open', 'people', 'photo', 'events', 'count', 'gallery', 'gift', 'rsvp']}
          hero={<><Frangipani className='ba-a' /><Frangipani className='ba-b' /><Frangipani className='ba-c' /></>}
          before={{ open: <Poleng />, events: <Poleng />, gift: <Poleng /> }}
          titles={{ events: 'Rangkaian upacara', rsvp: 'Kehadiran Anda' }}
        />
      )}
    </ThemeShell>
  );
}
