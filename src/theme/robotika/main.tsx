'use client';

import { Baloo_2, Share_Tech_Mono } from 'next/font/google';
import { Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Sudut, Tengah } from '../kit/Adegan';
import './robotika.css';

const baloo = Baloo_2({ subsets: ['latin'], variable: '--f-body', preload: false });
const mono = Share_Tech_Mono({ weight: '400', subsets: ['latin'], variable: '--f-mono', preload: false });

const Robot = () => <Hias el='robot' className='ro-bot'><Aset n='robot' /></Hias>;
/** Teman robot dari masa depan: mainan retro berwarna cerah */
export default function Robotika(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='robotika' fonts={`${baloo.variable} ${mono.variable}`} openMs={1300}
      cover={(ctx) => <div className='ro-lab' data-latar='true'><Hias el='iris' className='ro-iris' /><CoverText ctx={ctx} button='Nyalakan robot'><Robot /></CoverText></div>}
    >
      {(ctx) => (
        <><Taburan gaya='naik'><Aset n='gerigi' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'count', 'people', 'photo', 'story', 'events', 'calendar', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='zoom' judul='ketik' gaya={{ people: 'hadap', story: 'nomor', gallery: 'rapat', events: 'tumpuk', calendar: 'sobek', count: 'lingkar' }}
          before={{
            count: <Sudut n='gerigi' w={34} x={15} y={62} gerak='putar' />, people: <Sudut n='saturnus' w={34} x={8} y={74} sisi='kiri' gerak='apung' />,
            events: <Sudut n='gerigi' w={36} x={17} y={62} gerak='putar' />, calendar: <Sudut n='roket' w={21} x={-4} y={76} gerak='apung' />,
            gift: <Sudut n='ufo' w={32} x={6} y={92} sisi='kiri' gerak='apung' />, closing: <Sudut n='saturnus' w={32} x={8} y={80} gerak='apung' />,
          }}
          bawah={{
            hero: <Adegan t={92}><Tengah n='gerigi' w={52} x={-34} y={-8} gerak='putar' /><Tengah n='gerigi' w={30} x={40} y={30} gerak='putar' /><Tengah n='robot' w={50} x={4} y={4} /></Adegan>,
            closing: <Adegan t={66}><Tengah n='robot-kotak' w={34} x={-29} y={2} /><Tengah n='robot' w={34} x={1} y={2} /><Tengah n='robot-kuning' w={26} x={30} y={2} /></Adegan>,
          }}
          titles={{ people: ctx.view.isWedding ? 'Dua unit utama' : undefined, story: 'Riwayat versi', closing: 'Sampai jumpa!', events: 'Titik temu', count: 'Siap menyala dalam', gallery: 'Rekaman memori', gift: 'Slot hadiah', rsvp: 'Kirim sinyal' }}
        /></>
      )}
    </ThemeShell>
  );
}
