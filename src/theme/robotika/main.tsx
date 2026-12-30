'use client';

import { Baloo_2, Share_Tech_Mono } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Sudut, Tengah } from '../kit/Adegan';
import './robotika.css';

const baloo = Baloo_2({ subsets: ['latin'], variable: '--f-body', preload: false });
const mono = Share_Tech_Mono({ weight: '400', subsets: ['latin'], variable: '--f-mono', preload: false });

const Robot = () => <div className='ro-bot'><Aset n='robot' /></div>;
/** Teman robot dari masa depan: mainan retro berwarna cerah */
export default function Robotika(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='robotika' fonts={`${baloo.variable} ${mono.variable}`} openMs={1300}
      cover={(ctx) => <div className='ro-lab'><div className='ro-iris' aria-hidden='true' /><CoverText ctx={ctx} button='Nyalakan robot'><Robot /></CoverText></div>}
    >
      {(ctx) => (
        <><Taburan gaya='naik'><Aset n='gerigi' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'count', 'people', 'photo', 'story', 'events', 'calendar', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='zoom' gaya={{ people: 'kartu', story: 'nomor', gallery: 'rapat' }}
          before={{
            count: <Sudut n='gerigi' w={34} x={15} y={62} gerak='putar' />, people: <Sudut n='gerigi' w={26} x={11} y={55} sisi='kiri' gerak='putar' />,
            events: <Sudut n='gerigi' w={36} x={17} y={62} gerak='putar' />, calendar: <Sudut n='roket' w={21} x={-4} y={76} gerak='apung' />,
            gift: <Sudut n='gerigi' w={32} x={14} y={60} sisi='kiri' gerak='putar' />, closing: <Sudut n='gerigi' w={28} x={12} y={62} gerak='putar' />,
          }}
          bawah={{
            hero: <Adegan t={92}><Tengah n='gerigi' w={52} x={-34} y={-8} gerak='putar' /><Tengah n='gerigi' w={30} x={40} y={30} gerak='putar' /><Tengah n='robot' w={50} x={4} y={4} /></Adegan>,
            closing: <Adegan t={66}><Tengah n='robot' w={40} x={-13} y={0} /><Tengah n='robot' w={30} x={19} y={0} balik /></Adegan>,
          }}
          titles={{ people: ctx.view.isWedding ? 'Dua unit utama' : undefined, story: 'Riwayat versi', closing: 'Sampai jumpa!', events: 'Titik temu', count: 'Siap menyala dalam', gallery: 'Rekaman memori', gift: 'Slot hadiah', rsvp: 'Kirim sinyal' }}
        /></>
      )}
    </ThemeShell>
  );
}
