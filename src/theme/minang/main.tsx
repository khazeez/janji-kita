'use client';

import { Mulish, Yeseva_One } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './minang.css';

const yeseva = Yeseva_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const mulish = Mulish({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Rumah gadang dengan atap gonjong bertingkat */
const Gadang = () => (
  <svg className='mi-house' viewBox='0 0 400 250' aria-hidden='true'>
    <path d='M8 40q24 74 96 78h192q72-4 96-78-6 104-52 118H60Q14 144 8 40z' fill='#1c0d0a' />
    <path d='M72 22q16 66 74 72h108q58-6 74-72 2 92-40 106H112Q70 114 72 22z' fill='#3a1610' />
    <path d='M138 4q10 58 62 64 52-6 62-64 6 86-30 98h-64Q132 90 138 4z' fill='#1c0d0a' />
    <g stroke='#f2b632' strokeWidth='4' fill='none' strokeLinecap='round'>
      <path d='M8 40q24 74 96 78h192q72-4 96-78M72 22q16 66 74 72h108q58-6 74-72M138 4q10 58 62 64 52-6 62-64' />
    </g>
    <path d='M62 158h276v56H62z' fill='#b3202a' /><path d='M62 158h276v10H62zM62 204h276v10H62z' fill='#f2b632' />
    <g fill='#1c0d0a'><path d='M84 174h26v26H84zM128 174h26v26h-26zM246 174h26v26h-26zM290 174h26v26h-26z' /><path d='M180 172h40v78h-40z' /></g>
    <path d='M74 214h10v36H74zM134 214h10v36h-10zM256 214h10v36h-10zM316 214h10v36h-10z' fill='#1c0d0a' />
  </svg>
);

const Songket = () => <div className='mi-songket' aria-hidden='true' />;

/** Adat Minang: rumah gadang, marawa, dan songket pucuk rebung */
export default function Minang(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='minang' fonts={`${yeseva.variable} ${mulish.variable}`} openMs={1500}
      cover={(ctx) => <><div className='mi-marawa' aria-hidden='true'><i /><i /><i /></div><div className='mi-front'><CoverText ctx={ctx} button='Masuk ke rumah' /><Gadang /></div></>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} hero={<Gadang />} before={{ open: <Songket />, events: <Songket />, gift: <Songket /> }}
          titles={{ events: 'Alek kami', count: 'Menanti hari baik', rsvp: 'Kabari kami' }}
        />
      )}
    </ThemeShell>
  );
}
