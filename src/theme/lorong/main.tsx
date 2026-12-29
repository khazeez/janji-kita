'use client';

import { Gloock, Hanken_Grotesk } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Pasang, Tengah } from '../kit/Adegan';
import Isi, { CoverText } from '../kit/Isi';
import Kanvas3D from '../kit/Kanvas3D';
import './lorong.css';

const gloock = Gloock({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Dinding berlubang gapura, dari yang terjauh. Seukuran layar saja supaya hemat memori. */
const WALLS = ['#f28f6a', '#cb5e68', '#8d3a6b', '#54255e', '#2a1540'];
const Tunnel = () => <div className='lr-tunnel' aria-hidden='true'><div>{WALLS.map((color) => <svg key={color} viewBox='0 0 100 200' preserveAspectRatio='none'><path fillRule='evenodd' d='M0 0h100v200H0zM6 200V62Q6 16 50 14q44 2 44 48v138z' fill={color} /></svg>)}</div></div>;


const berdua = (k: HTMLCanvasElement) => import('./taman').then((m) => m.taman(k, true));
const sendiri = (k: HTMLCanvasElement) => import('./taman').then((m) => m.taman(k, false));

/** Magnolia mengapit kamelia, sama dengan bunga di gapuranya */
const Rangkaian = () => <Adegan t={44}><Pasang n='magnolia' w={42} x={6} y={2} putar={-8} /><Tengah n='kamelia' w={30} y={1} /></Adegan>;

/** Zoom 3D: berjalan menembus gapura bunga, lalu tiap bagian mendekat saat digulir */
export default function Lorong(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='lorong' fonts={`${gloock.variable} ${hanken.variable}`} openMs={1900}
      cover={(ctx) => <><Tunnel /><CoverText ctx={ctx} button='Masuk' /></>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          gaya={{ people: 'hadap', story: 'kartu', gallery: 'rol' }}
          hero={props.isEditorMode ? <Tunnel /> : <Kanvas3D className='lr-jalan' muat={ctx.view.isWedding ? berdua : sendiri}><Tunnel /></Kanvas3D>}
          bawah={{
            open: <Rangkaian />, calendar: <Rangkaian />, rsvp: <Rangkaian />,
            closing: (
              <Adegan t={104} className='lr-senja'>
                {ctx.view.isWedding ? <Tengah n='sejoli-gaun' w={46} y={4} warna='#2a1540' /> : <Tengah n='kamelia' w={44} y={4} />}
                <Pasang n='kamelia' w={30} x={12} y={-9} putar={-8} /><Pasang n='magnolia' w={48} x={-13} y={-3} putar={-12} />
              </Adegan>
            ),
          }}
          titles={{ story: 'Jalan ke sini', events: 'Kita bertemu di sini', count: 'Semakin dekat', gallery: 'Lebih dekat lagi', closing: 'Sampai di ujung' }}
        />
      )}
    </ThemeShell>
  );
}
