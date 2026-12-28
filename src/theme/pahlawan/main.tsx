'use client';

import { Bangers, Comic_Neue } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './pahlawan.css';

const bangers = Bangers({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const comic = Comic_Neue({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

const City = () => (
  <svg className='pa-city' viewBox='0 0 375 250' preserveAspectRatio='xMidYMax slice' aria-hidden='true'>
    <path d='M0 120h40V70h50v60h30V40h44v90h36V84h54v50h28V52h46v70h47v128H0z' fill='#3a1a8c' />
    <path d='M0 180h58v-44h44v50h46v-70h50v74h40v-52h56v40h81v72H0z' fill='#170a3d' />
    <g fill='#c6f135'><path d='M68 148h10v12H68zM84 148h10v12H84zM68 170h10v12H68zM160 130h10v12h-10zM178 130h10v12h-10zM178 152h10v12h-10zM250 150h12v12h-12zM272 150h12v12h-12zM140 56h8v10h-8zM322 68h8v10h-8z' /></g>
  </svg>
);

/** Sepasang pahlawan rekaan berjubah, terbang berdampingan */
const Heroes = () => (
  <svg className='pa-heroes' viewBox='0 0 300 190' aria-hidden='true'>
    <g stroke='#170a3d' strokeWidth='5' strokeLinejoin='round'>
      <path d='M96 84Q40 96 8 160q50-18 74-10 12-30 46-40z' fill='#ff7a1a' />
      <path d='M88 92l52-34 24 20-48 44-54 40-14-10z' fill='#5b2bd9' /><path d='M146 62l58-40 14 14-54 44z' fill='#5b2bd9' />
      <circle cx='148' cy='48' r='19' fill='#d99a6c' /><path d='M129 44q20-22 38-2l-2 10-36 2z' fill='#170a3d' />
      <path d='M176 128Q132 150 116 186q44-22 66-14 8-22 36-32z' fill='#c6f135' />
      <path d='M170 136l48-30 22 18-44 38-46 30-12-10z' fill='#e0337b' /><path d='M224 108l52-34 13 13-49 38z' fill='#e0337b' />
      <circle cx='226' cy='98' r='18' fill='#c68454' /><path d='M208 98q-8-26 18-26 24 2 18 22-14-8-36 4z' fill='#170a3d' />
    </g>
  </svg>
);

const Boom = ({ children }: { children: string }) => <p className='pa-boom' aria-hidden='true'>{children}</p>;

/** Komik pahlawan super rekaan: panel tebal, titik cetak, dan ledakan tulisan */
export default function Pahlawan(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='pahlawan' fonts={`${bangers.variable} ${comic.variable}`} openMs={1100}
      cover={(ctx) => <div className='pa-page'><div className='pa-rays' aria-hidden='true' /><City /><Heroes /><CoverText ctx={ctx} button='Mulai aksi' /><div className='pa-flash' aria-hidden='true' /></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'count', 'photo', 'events', 'gallery', 'gift', 'rsvp']}
          hero={<><div className='pa-rays' aria-hidden='true' /><City /><Heroes /></>}
          before={{ people: <Boom>Kenalan!</Boom>, events: <Boom>Catat!</Boom>, rsvp: <Boom>Ayo!</Boom> }}
          titles={{ events: 'Markas pertemuan', count: 'Aksi dimulai dalam', gallery: 'Edisi spesial', gift: 'Kirim hadiah', rsvp: 'Gabung dengan kami?' }}
        />
      )}
    </ThemeShell>
  );
}
