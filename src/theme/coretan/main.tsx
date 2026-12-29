'use client';

import { Gochi_Hand, Patrick_Hand } from 'next/font/google';
import { toCategory, type EventCategory } from '@/lib/eventCategory';
import { GuestGreeting, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import Isi, { Taburan, Title } from '../kit/Isi';
import './coretan.css';

const gochi = Gochi_Hand({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const patrick = Patrick_Hand({ weight: '400', subsets: ['latin'], variable: '--f-body', preload: false });

// Satu garis per goresan, supaya bisa "digambar" berurutan
const DOODLES: Record<EventCategory, string[]> = {
  wedding: [
    'M60 88C28 66 14 48 17 31 20 15 42 12 59 36 70 13 95 13 101 31 106 49 88 69 59 89',
    'M30 38C31 29 38 25 44 28', 'M4 74Q12 66 20 72M100 78Q109 70 116 76M12 14l5 7M108 9l-4 8',
  ],
  birthday: [
    'M19 90L18 58Q58 53 101 58L102 91Q60 95 19 90', 'M18 68Q28 80 38 69T58 70 79 69 101 68',
    'M41 56L42 34M60 55L59 30M80 56L81 34', 'M42 32Q35 24 43 16 49 25 42 32M59 28Q52 20 60 11 66 21 59 28M81 32Q75 24 82 16 88 25 81 32',
  ],
  circumcision: ['M72 14C40 12 24 40 34 65 44 89 76 92 91 72 66 78 48 58 55 36 58 26 64 19 73 14', 'M88 24l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z'],
  gathering: ['M14 52Q38 28 60 12 82 30 107 53', 'M25 45L26 91Q60 94 95 90L94 44', 'M50 91L51 64Q60 60 70 64L70 91', 'M34 56h9v10h-9zM78 56h9v10h-9z'],
  corporate: ['M16 20Q60 15 104 20L103 72Q60 76 17 72Z', 'M28 60L46 44 60 53 89 30', 'M78 29L90 29 89 41', 'M60 75L60 86M42 95L60 85 79 95'],
  other: ['M22 92L45 38Q70 48 78 71Z', 'M38 56Q52 62 61 77M31 73Q38 77 42 84', 'M62 34Q64 22 56 14M72 42Q84 32 82 18M80 56Q92 50 104 56', 'M96 26l4 4M44 18l3 5M103 74l5 2'],
};

function Doodle({ category }: { category: EventCategory }) {
  return (
    <svg className='co-doodle' viewBox='0 0 120 100' aria-hidden='true'>
      {DOODLES[category].map((d, i) => <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * 0.45}s` }} />)}
    </svg>
  );
}

/** Bunga yang dikeringkan di antara halaman buku */
const Bunga = () => <Adegan t={58}><Pasang n='anggrek' w={25} x={8} y={2} putar={-9} /><Tengah n='narsis' w={23} y={1} /></Adegan>;

/** Coretan tangan: pulpen biru, stabilo, dan bunga kering di buku tulis */
export default function Coretan(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='coretan' fonts={`${gochi.variable} ${patrick.variable}`} openMs={800}
      cover={(ctx) => (
        <div className='co-cover'>
          <Doodle category={toCategory(ctx.data.eventCategory)} />
          <Title ctx={ctx} />
          <GuestGreeting name={ctx.guestName} />
          <button type='button' className='k-button' onClick={ctx.open}>Buka halamannya</button>
          <div className='co-kering' aria-hidden='true'><Aset n='anggrek' /></div>
        </div>
      )}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='kupu-emas' /><Aset n='kupu-biru' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' gaya={{ people: 'silang', story: 'garis', gallery: 'kipas' }}
          hero={<Doodle category={toCategory(ctx.data.eventCategory)} />}
          bawah={{ hero: <Bunga />, calendar: <Adegan t={34}><Pasang n='kupu-biru' w={20} x={12} y={6} gerak='apung' /><Tengah n='kupu-emas' w={31} y={10} gerak='apung' d={-1} /></Adegan>, rsvp: <Bunga />, closing: <Adegan t={92}><Pasang n='bunga-jingga' w={26} x={3} y={1} putar={-8} /><Pasang n='anggrek' w={27} x={22} y={1} putar={-3} /><Tengah n='narsis' w={33} y={1} /></Adegan> }}
          titles={{ story: 'Dari halaman pertama', events: 'Catat, ya!', count: 'Tinggal...', gallery: 'Tempelan foto', gift: 'Mau kirim hadiah?', rsvp: 'Datang, kan?', closing: 'Udah, segitu dulu' }}
        /></>
      )}
    </ThemeShell>
  );
}
