'use client';

import { Gochi_Hand, Patrick_Hand } from 'next/font/google';
import { toCategory, type EventCategory } from '@/lib/eventCategory';
import { TombolTema, useEl, Hias, GuestGreeting, ThemeShell, type ThemeProps } from '../kit';
import Isi, { Title } from '../kit/Isi';
import './coretan.css';
import './varian.css';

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
    <svg className='co-doodle' viewBox='0 0 120 100' aria-hidden='true' {...useEl('h-gambar')}>
      {DOODLES[category].map((d, i) => <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * 0.45}s` }} />)}
    </svg>
  );
}

const MERAH = '#d8434e';
const STABILO = '#ffe14a';
/** [goresan, warna, tebal]; stabilo lebih dulu supaya garis pulpennya tetap di atas */
type Goresan = [string, string?, number?];
const GAMBAR = {
  surat: [
    ['M20 68L38 50M32 72L56 50M46 73L72 47M62 73L82 54', STABILO, 7], ['M12 30Q50 26 89 29L90 74Q50 78 13 75Z'], ['M13 31Q34 50 51 56 70 47 89 30'],
    ['M51 48C44 42 39 37 42 32 46 28 50 32 51 36 53 30 59 29 61 34 62 39 56 43 51 48', MERAH],
  ],
  cincin: [
    ['M38 42C22 42 14 54 15 66 17 80 30 88 42 85 56 82 61 70 58 58 55 47 47 42 38 42'], ['M66 40C52 41 45 52 47 64 49 78 61 86 73 82 87 78 91 64 86 53 82 44 75 39 66 40'],
    ['M30 40L25 30 31 22 43 22 49 30 43 41M25 30Q36 33 49 30M35 22L37 40', MERAH], ['M36 14l1-7M52 16l5-6M20 18l-5-5', STABILO, 4],
  ],
  peta: [
    ['M36 34L60 24M34 46L68 32M38 57L70 43', STABILO, 7], ['M50 90C34 68 26 54 28 40 30 24 42 16 53 17 68 19 76 31 73 45 70 58 60 74 50 90'],
    ['M51 30C44 30 40 36 41 42 43 49 52 51 57 46 62 39 59 31 51 30', MERAH], ['M30 84Q14 88 22 94 50 100 78 94 88 88 70 84'],
  ],
  jam: [
    ['M28 62L58 24M38 74L74 32M54 78L80 48', STABILO, 7], ['M50 12C26 12 11 30 12 51 13 74 30 89 52 88 75 87 90 70 88 48 86 27 70 12 50 12'],
    ['M50 28L51 52 68 61', MERAH, 3.4], ['M50 17v5M83 50h-5M50 83v-5M17 50h5'],
  ],
  kamera: [
    ['M16 74L30 40M26 77L38 60M72 76L84 44', STABILO, 7], ['M10 32Q30 29 34 30L40 20Q50 18 62 20L67 30 90 31Q92 55 90 80 50 83 11 80 8 55 10 32'],
    ['M50 40C38 40 32 48 33 57 34 67 42 73 52 72 63 71 69 63 67 54 65 45 58 40 50 40'], ['M76 38h7M20 40h5'], ['M80 18l4-9M90 21l8-5', MERAH],
  ],
  kado: [
    ['M22 82L40 48M34 86L46 62M58 84L78 48M72 86L82 66', STABILO, 7], ['M16 42Q50 39 85 42L84 88Q50 91 17 88Z'], ['M11 30Q50 26 90 30L90 42Q50 45 11 42Z'],
    ['M50 90L50 28C36 28 28 20 33 13 40 7 49 18 50 28 52 17 62 7 69 13 73 21 63 28 50 28', MERAH],
  ],
  pesawat: [['M8 52L92 14 62 84 46 60Z'], ['M92 14L46 60 44 82 56 71'], ['M36 82C28 94 16 96 14 88S28 78 26 92 10 100 2 92', MERAH]],
} satisfies Record<string, Goresan[]>;

const Garis = ({ isi, jeda = .5 }: { isi: Goresan[]; jeda?: number }) => isi.map(([d, warna, tebal], i) => (
  <path key={d} d={d} pathLength={1} style={{ stroke: warna, strokeWidth: tebal, animationDelay: `${.25 + i * jeda}s` }} />
));

/** Gambar kecil di tepi kertas, digoreskan begitu terlihat */
const Gores = ({ n, kiri }: { n: keyof typeof GAMBAR; kiri?: boolean }) => (
  <div className='a-sudut co-gores' data-sisi={kiri ? 'kiri' : undefined} aria-hidden='true'>
    <svg className='co-doodle' viewBox='0 0 100 100' data-hiasan {...useEl(`h-gambar_${n}`)}><Garis isi={GAMBAR[n]} /></svg>
  </div>
);

const SEJOLI: Goresan[] = [
  ['M118 130L130 100M126 133L142 98M137 133L149 106M148 132L155 118', STABILO, 7],
  ['M14 138Q60 134 100 138T188 136'],
  ['M70 44C62 44 58 50 59 57 60 65 66 69 72 68 80 67 84 60 82 53 80 46 76 44 70 44'], ['M59 53Q60 39 72 41 83 40 83 53 77 46 70 49 64 47 59 53M62 44L68 40M68 47L76 41'],
  ['M66 60Q71 65 76 60M67 54v2M76 54v2'], ['M62 70Q71 75 80 70L84 108 58 108Z'], ['M71 74l-4 4 4 5 4-5zM71 83L71 106', MERAH],
  ['M65 108L64 134 57 135M77 108L78 134 85 135'], ['M62 74Q49 86 53 101'],
  ['M131 46C123 46 119 52 120 59 121 67 127 71 133 70 141 69 145 62 143 55 141 48 137 46 131 46'], ['M120 56Q120 41 132 41 144 41 145 56 158 84 164 116M122 47Q132 53 143 48'],
  ['M127 62Q132 67 137 62M127 56v2M137 56v2'], ['M125 72Q132 76 139 72L141 90Q156 112 162 134 132 140 104 134 112 110 123 90Z'], ['M107 130Q113 124 120 130T134 130 148 130 160 130'],
  ['M80 75Q91 89 102 92 113 88 125 77'],
  ['M101 34C90 25 82 18 86 10 91 4 99 8 101 15 104 6 113 4 117 11 119 19 111 26 101 34', MERAH, 3], ['M40 30q4-5 8 0 4-5 8 0M150 22q4-5 8 0 4-5 8 0'],
];

/** Coretan tangan: pulpen biru, pensil merah, dan stabilo yang menggambar sendiri di buku tulis */
export default function Coretan(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='coretan' fonts={`${gochi.variable} ${patrick.variable}`} openMs={800}
      cover={(ctx) => (
        <div className='co-cover' data-latar='true'>
          <Doodle category={toCategory(ctx.data.eventCategory)} />
          <Title ctx={ctx} />
          <GuestGreeting name={ctx.guestName} />
          <TombolTema onClick={ctx.open}>Buka halamannya</TombolTema>
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='putar' judul='sapu' gaya={{ people: 'silang', story: 'kelok', gallery: 'kipas', events: 'angka', count: 'besar' }}
          hero={<Doodle category={toCategory(ctx.data.eventCategory)} />}
          fotoAtas
          before={{
            people: <Gores n='cincin' />, story: <Gores n='surat' />, events: <Gores n='peta' />, count: <Gores n='jam' />, gallery: <Gores n='kamera' />, gift: <Gores n='kado' />, rsvp: <Gores n='pesawat' />,
          }}
          bawah={{
            closing: <Hias el='akhir' className='co-akhir'>{ctx.view.isWedding
              ? <svg className='co-doodle' viewBox='0 0 200 142' data-hiasan><Garis isi={SEJOLI} jeda={.26} /></svg>
              : <Doodle category={toCategory(ctx.data.eventCategory)} />}</Hias>,
          }}
          titles={{ story: 'Dari halaman pertama', events: 'Catat, ya!', count: 'Tinggal...', gallery: 'Tempelan foto', gift: 'Mau kirim hadiah?', rsvp: 'Datang, kan?', closing: 'Udah, segitu dulu' }}
        />
      )}
    </ThemeShell>
  );
}
