'use client';

import { Akaya_Kanadaka, Karla, Noto_Sans_Balinese } from 'next/font/google';
import { Tulis, Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Pojok, Semat, Sudut, Tengah } from '../kit/Adegan';
import './bali.css';
import './varian.css';

// Huruf Latin yang lekuknya sebundar aksara Bali
const akaya = Akaya_Kanadaka({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const aksara = Noto_Sans_Balinese({ weight: '400', subsets: ['balinese'], variable: '--f-aksara', preload: false });
const karla = Karla({ subsets: ['latin'], variable: '--f-body', preload: false });

const Endek = () => <Hias el='endek' className='ba-endek' />;

/** Adat Bali: candi bentar yang terbuka, kamboja, dan senja di pantai */
export default function Bali(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='bali' fonts={`${akaya.variable} ${aksara.variable} ${karla.variable}`} openMs={1700}
      cover={(ctx) => (
        <div className='ba-sky' data-latar='true'>
          <CoverText ctx={ctx} button='Masuk' />
          <Hias el='gapura_kiri' className='ba-gate'><Aset n='gapura' /></Hias><Hias el='gapura_kanan' className='ba-gate ba-right'><Aset n='gapura' /></Hias><Endek />
        </div>
      )}
    >
      {(ctx) => (
        <><Taburan><Aset n='kamboja' /></Taburan>
        <Isi
          ctx={ctx} salam='Om Swastiastu,' order={['open', 'people', 'photo', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' judul='rapat' gaya={{ people: 'seling', story: 'garis', gallery: 'tangga', events: 'jam', calendar: 'sobek', count: 'lingkar' }} semat={<Semat n='semat-bali' />}
          hero={<><Pojok n='buket-bali' w={78} di='kanan-atas' /><Pojok n='buket-bali' w={46} di='kiri-bawah' /></>}
          before={{
            open: <Sudut n='sisi-bali' w={24} />, quote: <Sudut n='sisi-bali-2' w={24} sisi='kiri' />, story: <Sudut n='sisi-bali' w={24} />,
            events: <Endek />, count: <Sudut n='sisi-bali-2' w={24} sisi='kiri' />, gift: <Sudut n='sisi-bali' w={24} />, closing: <Endek />,
          }}
          bawah={{
            hero: <Tulis el='aksara' className='ba-aksara' lang='ban-Bali'>ᬭᬳᬚᭂᬂᬭᬯᬸᬄ</Tulis>,
            closing: (
              <Adegan t={112} className='ba-senja'>
                <Pasang n='kelapa' w={34} x={15} y={14} balik warna='#7a3a24' />
                {ctx.view.isWedding && <Tengah n='sejoli-gandeng' w={27} y={2} warna='#2a1a14' />}
                <Pasang n='gapura' w={36} x={0} />
              </Adegan>
            ),
          }}
          quote={{ text: 'Semoga kalian tidak terpisahkan, mencapai usia penuh, dan bersukacita di rumah sendiri bersama anak dan cucu.', source: 'Rgveda X.85.42' }}
          titles={{ events: 'Rangkaian upacara', rsvp: 'Kehadiran Anda', story: 'Awal cerita kami', closing: 'Sampai jumpa' }}
        /></>
      )}
    </ThemeShell>
  );
}
