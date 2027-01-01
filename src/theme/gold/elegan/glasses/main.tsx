'use client';

import { useEffect, useState } from 'react';
import { Cormorant, Jost } from 'next/font/google';
import { Hias, ThemeShell, type ThemeContext, type ThemeProps } from '@/theme/kit';
import Isi, { CoverText } from '@/theme/kit/Isi';
import './glasses.css';
import './varian.css';

const cormorant = Cormorant({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', preload: false });
const jost = Jost({ subsets: ['latin'], variable: '--f-body', preload: false });

/** Foto pasangan berganti pelan di belakang kaca. Hanya foto yang tampil dan yang berikutnya yang dimuat. */
function Latar({ ctx, diam }: { ctx: ThemeContext; diam?: boolean }) {
  const { photos } = ctx.view;
  const banyak = photos.length;
  const [kini, setKini] = useState(0);
  useEffect(() => {
    if (diam || banyak < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const jam = setInterval(() => setKini((n) => n + 1), 7000);
    return () => clearInterval(jam);
  }, [diam, banyak]);
  return (
    <Hias el='foto-latar' latar='isi' className='gl-latar'>
      {photos.map((src, i) => (i === kini % banyak || (!diam && i === (kini + 1) % banyak) || (kini > 0 && i === (kini - 1) % banyak)) && (
        <img key={src} src={src} alt='' decoding='async' data-tampil={i === kini % banyak || undefined} />
      ))}
    </Hias>
  );
}

/** Inisial di keping kaca */
const Segel = ({ huruf }: { huruf: string[] }) => <Hias el='segel' className='gl-segel'><span>{huruf[0]}{huruf[1] && <><i>&amp;</i>{huruf[1]}</>}</span></Hias>;

/** Kaca bening di atas foto kalian sendiri */
export default function Glasses(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='glasses' fonts={`${cormorant.variable} ${jost.variable}`} openMs={1000}
      cover={(ctx) => <><Latar ctx={ctx} diam /><div className='gl-kaca'><CoverText ctx={ctx} /></div></>}
    >
      {(ctx) => (
        <><Latar ctx={ctx} />
        <Isi
          ctx={ctx} order={['open', 'people', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='zoom' judul='rapat' gaya={{ people: 'hadap', story: 'garis', gallery: 'sampul', events: 'jam', calendar: 'pekan', count: 'besar' }}
          bawah={{ closing: <Segel huruf={[...ctx.view.initials]} /> }}
          titles={{ story: 'Perjalanan kami', events: 'Hari bahagia', closing: 'Sampai bertemu' }}
        /></>
      )}
    </ThemeShell>
  );
}
