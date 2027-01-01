'use client';

import { muatPanggung } from '@/lib/khususBrowser';
import { useCallback } from 'react';
import { Sora, Unbounded } from 'next/font/google';
import { useKalimat, Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import Kanvas3D from '../kit/Kanvas3D';
import './kinetik.css';

const unbounded = Unbounded({ subsets: ['latin'], variable: '--f-display', preload: false });
const sora = Sora({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Kubus CSS 3D dengan inisial di tiap sisi */
const Cube = ({ letters, polos }: { letters: string[]; polos?: boolean }) => (
  <Hias el={polos ? 'kubus_css' : 'kubus'} className='ki-scene'>
    <div className='ki-cube'>{[0, 1, 2, 3, 4, 5].map((i) => <i key={i}>{letters[i % letters.length]}</i>)}</div>
  </Hias>
);

const Ticker = ({ text }: { text: string }) => (
  <Hias el='pita' className='ki-ticker'><p>{`${useKalimat('h-pita', text)} ● `.repeat(6)}</p></Hias>
);

/** Versi 3D menggantikan kubus CSS di HP yang sanggup */
function Panggung({ letters, cincin }: { letters: string[]; cincin: boolean }) {
  const kunci = letters.join('');
  const muat = useCallback((k: HTMLCanvasElement) => muatPanggung().then((m) => m.panggung(k, [...kunci], cincin)), [kunci, cincin]);
  return <Kanvas3D className='ki-3d' tanda='h-kubus' muat={muat}><Cube polos letters={letters} /></Kanvas3D>;
}

/** Motion graphic 3D: kubus berputar, pita berjalan, panel yang berayun saat digulir */
export default function Kinetik(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='kinetik' fonts={`${unbounded.variable} ${sora.variable}`} openMs={1200}
      cover={(ctx) => <div className='ki-stage' data-latar='true'><Hias el='floor' className='ki-floor' /><CoverText ctx={ctx} button='Putar'><Cube letters={ctx.view.initials} /></CoverText></div>}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} order={['open', 'photo', 'people', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          judul='naik' gaya={{ story: 'tumpuk', gallery: 'film', events: 'tumpuk', calendar: 'pekan', count: 'besar' }}
          hero={<><Hias el='floor' className='ki-floor' />{props.isEditorMode ? <Cube letters={ctx.view.initials} /> : <Panggung letters={ctx.view.initials} cincin={ctx.view.isWedding} />}</>}
          before={{ open: <Ticker text={ctx.view.title} />, events: <Ticker text='Simpan tanggalnya' />, closing: <Ticker text={ctx.view.title} /> }}
          bawah={{ closing: <Hias el='akhir' className='ki-akhir'><div className='ki-floor' /><Cube letters={ctx.view.initials} /></Hias> }}
          titles={{ events: 'Kapan, di mana', count: 'Mulai dalam', rsvp: 'Datang?', story: 'Dari awal', closing: 'Sampai jumpa' }}
        />
      )}
    </ThemeShell>
  );
}
