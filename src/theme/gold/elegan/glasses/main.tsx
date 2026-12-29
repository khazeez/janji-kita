'use client';

import { useEffect, useState } from 'react';
import { Fraunces, Outfit } from 'next/font/google';
import { ThemeShell, type ThemeContext, type ThemeProps } from '@/theme/kit';
import Adegan, { Aset, Pasang, Tengah } from '@/theme/kit/Adegan';
import Isi, { CoverText, Taburan } from '@/theme/kit/Isi';
import './glasses.css';

const fraunces = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', preload: false });
const outfit = Outfit({ subsets: ['latin'], variable: '--f-body', preload: false });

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
    <div className='gl-latar' aria-hidden='true'>
      {photos.map((src, i) => (i === kini % banyak || (!diam && i === (kini + 1) % banyak) || (kini > 0 && i === (kini - 1) % banyak)) && (
        <img key={src} src={src} alt='' decoding='async' data-tampil={i === kini % banyak || undefined} />
      ))}
    </div>
  );
}

const Magnolia = () => <Adegan t={36}><Pasang n='magnolia' w={36} x={10} y={1} putar={-12} /><Tengah n='magnolia' w={42} y={3} /></Adegan>;

/** Kaca bening di atas foto kalian sendiri */
export default function Glasses(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='glasses' fonts={`${fraunces.variable} ${outfit.variable}`} openMs={1000}
      cover={(ctx) => <><Latar ctx={ctx} diam /><div className='gl-kaca'><CoverText ctx={ctx} /></div></>}
    >
      {(ctx) => (
        <><Latar ctx={ctx} /><Taburan gaya='lintas'><Aset n='kupu-biru' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' gaya={{ people: 'hadap', story: 'garis', gallery: 'rol' }}
          bawah={{ open: <Magnolia />, calendar: <Magnolia />, closing: <Adegan t={52}><Pasang n='monstera' w={48} x={1} y={8} putar={-12} /><Tengah n='magnolia' w={62} y={2} /></Adegan> }}
          titles={{ story: 'Perjalanan kami', events: 'Hari bahagia', closing: 'Sampai bertemu' }}
        /></>
      )}
    </ThemeShell>
  );
}
