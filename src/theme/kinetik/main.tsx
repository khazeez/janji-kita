'use client';

import { Sora, Unbounded } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import './kinetik.css';

const unbounded = Unbounded({ subsets: ['latin'], variable: '--f-display', preload: false });
const sora = Sora({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Kubus CSS 3D dengan inisial di tiap sisi */
const Cube = ({ letters }: { letters: string[] }) => (
  <div className='ki-scene' aria-hidden='true'>
    <div className='ki-cube'>{[0, 1, 2, 3, 4, 5].map((i) => <i key={i}>{letters[i % letters.length]}</i>)}</div>
  </div>
);

const Ticker = ({ text }: { text: string }) => (
  <div className='ki-ticker' aria-hidden='true'><p>{`${text} ● `.repeat(6)}</p></div>
);

/** Motion graphic 3D: kubus berputar, pita berjalan, panel yang berayun saat digulir */
export default function Kinetik(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='kinetik' fonts={`${unbounded.variable} ${sora.variable}`} openMs={1200}
      cover={(ctx) => <div className='ki-stage'><div className='ki-floor' aria-hidden='true' /><CoverText ctx={ctx} button='Putar'><Cube letters={ctx.view.initials} /></CoverText></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'photo', 'people', 'events', 'count', 'gallery', 'gift', 'rsvp']}
          hero={<><div className='ki-floor' aria-hidden='true' /><Cube letters={ctx.view.initials} /></>}
          before={{ open: <Ticker text={ctx.view.title} />, events: <Ticker text='Simpan tanggalnya' /> }}
          titles={{ events: 'Kapan, di mana', count: 'Mulai dalam', rsvp: 'Datang?' }}
        />
      )}
    </ThemeShell>
  );
}
