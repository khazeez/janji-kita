'use client';

import { Baloo_2, Share_Tech_Mono } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import './robotika.css';

const baloo = Baloo_2({ subsets: ['latin'], variable: '--f-body', preload: false });
const mono = Share_Tech_Mono({ weight: '400', subsets: ['latin'], variable: '--f-mono', preload: false });

const Robot = () => <div className='ro-bot'><Aset n='robot' /></div>;
/** Tiga roda gigi yang berputar bersama */
const Gerigi = () => <Adegan t={28}><Pasang n='gerigi' w={20} x={13} y={3} gerak='putar' /><Tengah n='gerigi' w={26} y={1} gerak='putar' d={-6} /></Adegan>;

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
          masuk='zoom' gaya={{ people: 'kartu', story: 'nomor', gallery: 'rapat', events: 'tiket' }}
          atas={{ count: <Gerigi />, calendar: <Adegan t={52}><Tengah n='roket' w={32} y={3} gerak='apung' /><Pasang n='gerigi' w={17} x={9} y={5} gerak='putar' /></Adegan>, gift: <Gerigi /> }}
          bawah={{
            hero: <Adegan t={82}><Pasang n='gerigi' w={34} x={-6} y={4} gerak='putar' /><Tengah n='robot' w={46} y={2} /></Adegan>,
            rsvp: <Adegan t={40}><Tengah n='roket' w={26} y={2} gerak='apung' /></Adegan>,
            closing: <Adegan t={76}><Pasang n='robot' w={36} x={10} y={2} /></Adegan>,
          }}
          titles={{ people: ctx.view.isWedding ? 'Dua unit utama' : undefined, story: 'Riwayat versi', closing: 'Sampai jumpa!', events: 'Titik temu', count: 'Siap menyala dalam', gallery: 'Rekaman memori', gift: 'Slot hadiah', rsvp: 'Kirim sinyal' }}
        /></>
      )}
    </ThemeShell>
  );
}
