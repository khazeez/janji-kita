'use client';

import { muatTaman } from '@/lib/khususBrowser';
import type { CSSProperties } from 'react';
import { Gloock, Hanken_Grotesk } from 'next/font/google';
import { Hias, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Pasang, Pojok, Semat, Sudut, Tengah } from '../kit/Adegan';
import Isi, { CoverText } from '../kit/Isi';
import Kanvas3D from '../kit/Kanvas3D';
import './lorong.css';

const gloock = Gloock({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Dinding batu berlubang gapura, dari yang terjauh. Seukuran layar saja supaya hemat memori. */
const WALLS = ['#d9805f', '#b65a5e', '#83396a', '#54255e', '#2a1540'];
const Tunnel = ({ polos }: { polos?: boolean }) => <Hias el={polos ? 'gapura_css' : 'gapura'} latar className='lr-tunnel'><div>{WALLS.map((color) => <i key={color} style={{ '--w': color } as CSSProperties} />)}</div></Hias>;

const berdua = (k: HTMLCanvasElement) => muatTaman().then((m) => m.taman(k, true));
const sendiri = (k: HTMLCanvasElement) => muatTaman().then((m) => m.taman(k, false));

/** Zoom 3D: berjalan menembus gapura bunga, lalu tiap bagian mendekat saat digulir */
export default function Lorong(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='lorong' fonts={`${gloock.variable} ${hanken.variable}`} openMs={1900}
      cover={(ctx) => <><Tunnel /><div className='lr-rimbun'><Pojok n='buket-lorong' w={50} di='kiri-atas' /><Pojok n='buket-lorong' w={50} di='kanan-atas' /></div><CoverText ctx={ctx} button='Masuk' /></>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          judul='rapat' gaya={{ people: 'hadap', story: 'kelok', gallery: 'sampul', events: 'angka', calendar: 'pekan', count: 'besar' }} semat={<Semat n='semat-lorong' />}
          before={{
            people: <Sudut n='sisi-lorong' w={24} />, story: <Sudut n='sisi-lorong-2' w={24} sisi='kiri' />, calendar: <Sudut n='sisi-lorong' w={24} y={74} />,
            gallery: <Sudut n='sisi-lorong-2' w={20} y={50} sisi='kiri' />, rsvp: <Sudut n='sisi-lorong' w={24} />,
          }}
          hero={props.isEditorMode ? <Tunnel /> : <Kanvas3D className='lr-jalan' tanda='h-gapura' muat={ctx.view.isWedding ? berdua : sendiri}><Tunnel polos /></Kanvas3D>}
          bawah={{
            closing: (
              <Adegan t={112}>
                {ctx.view.isWedding ? <Tengah n='sejoli-gaun' w={46} y={4} warna='#2a1540' /> : <Tengah n='kamelia' w={44} y={4} />}
                <Pasang n='buket-lorong' w={46} jungkir balik />
              </Adegan>
            ),
          }}
          titles={{ story: 'Jalan ke sini', events: 'Kita bertemu di sini', count: 'Semakin dekat', gallery: 'Lebih dekat lagi', closing: 'Sampai di ujung' }}
        />
      )}
    </ThemeShell>
  );
}
