'use client';

import { useState } from 'react';
import { Pixelify_Sans, Space_Mono } from 'next/font/google';
import { El, Tulis, TombolTema, Hias, GuestGreeting, ThemeShell, type ThemeContext, type ThemeProps } from '../kit';
import Adegan, { Aset, Pasang, Sudut, Tengah } from '../kit/Adegan';
import Isi, { Taburan } from '../kit/Isi';
import MiniGame from './MiniGame';
import './petualangan.css';
import './varian.css';

const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--f-display', preload: false });
const mono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

function Cover({ ctx }: { ctx: ThemeContext }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className='pe-cover' data-latar='true'>
      <El as='h1' el='nama'>{ctx.view.title}</El>
      {playing ? <MiniGame onWin={ctx.open} /> : (
        <>
          <GuestGreeting name={ctx.guestName} />
          <Tulis el='isi'>Kumpulkan 5 bintang untuk membuka undangan ini.</Tulis>
          <TombolTema onClick={() => setPlaying(true)}>Mulai main</TombolTema>
        </>
      )}
      <TombolTema el='tombol-lewati' className='pe-skip' onClick={ctx.open}>Langsung lihat undangan</TombolTema>
      <Hias el='ground' className='pe-ground' />
    </div>
  );
}

const Tanah = () => <Hias el='ground' className='pe-ground' />;

/** Permainan piksel sederhana. Selalu ada jalan pintas untuk tamu yang tidak ingin main. */
export default function Petualangan(props: ThemeProps) {
  return (
    <ThemeShell {...props} name='petualangan' fonts={`${pixel.variable} ${mono.variable}`} openMs={600} cover={(ctx) => <Cover ctx={ctx} />}>
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='px-merpati' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='jatuh' judul='ketik' gaya={{ people: 'silang', story: 'kartu', gallery: 'film', events: 'jam', calendar: 'sobek', count: 'kotak' }}
          before={{ photo: <Sudut n='px-balon' w={20} x={-4} y={78} gerak='apung' />, count: <Sudut n='px-ufo' w={24} x={-3} y={110} sisi='kiri' gerak='apung' />, rsvp: <Sudut n='px-balon' w={18} x={-5} y={84} sisi='kiri' gerak='apung' />, gift: <Hias el='bata' className='pe-bata' /> }}
          atas={{ gift: <Adegan t={30}><Tengah n='px-peti' w={26} y={3} gerak='apung' /></Adegan> }}
          bawah={{
            hero: <><Adegan t={66}><Tengah n='px-kelapa' w={38} x={-30} y={9} balik /><Tengah n='px-kelapa' w={26} x={38} y={9} /><Tengah n='px-peti' w={24} x={14} y={9} /></Adegan><Tanah /></>,
            calendar: <><Adegan t={52}><Tengah n='px-kelapa' w={28} x={32} y={9} /><Tengah n='px-kamelia' w={15} x={7} y={10} /><Tengah n='px-kamelia' w={11} x={-6} y={10} /></Adegan><Tanah /></>,
            closing: <><Adegan t={82}><Pasang n='px-kelapa' w={34} x={-3} y={9} balik />{ctx.view.isWedding ? <Tengah n='px-sejoli-gandeng' w={36} y={9} /> : <Tengah n='px-peti' w={36} y={9} />}</Adegan><Tanah /></>,
          }}
          titles={{ people: 'Pemain utama', story: 'Level demi level', events: 'Misi: datang tepat waktu', count: 'Waktu tersisa', gallery: 'Album', gift: 'Peti hadiah', rsvp: 'Ikut main?', closing: 'Level berikutnya' }}
        /></>
      )}
    </ThemeShell>
  );
}
