'use client';

import { Akaya_Kanadaka, Karla, Noto_Sans_Balinese } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import './bali.css';

// Huruf Latin yang lekuknya sebundar aksara Bali
const akaya = Akaya_Kanadaka({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const aksara = Noto_Sans_Balinese({ weight: '400', subsets: ['balinese'], variable: '--f-aksara', preload: false });
const karla = Karla({ subsets: ['latin'], variable: '--f-body', preload: false });

const Endek = () => <div className='ba-endek' aria-hidden='true' />;

/** Kamboja di atas daun monstera, menjulur dari kedua sudut atas */
const Kamboja = ({ w = 40 }: { w?: number }) => (
  <Adegan t={w * .95}><Pasang n='monstera' w={w * .92} x={-w * .26} y={-w * .16} putar={20} atas /><Pasang n='melati' w={w} x={-w * .08} y={w * .02} balik jungkir putar={-4} atas /></Adegan>
);
/** Kuntum kamboja berjajar, yang tengah paling besar */
const Kuntum = () => <Adegan t={20}><Pasang n='kamboja' w={9} x={21} y={4} putar={-20} /><Pasang n='kamboja' w={12} x={31} y={3} putar={14} /><Tengah n='kamboja' w={17} y={2} /></Adegan>;

/** Adat Bali: candi bentar yang terbuka, kamboja, dan senja di pantai */
export default function Bali(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='bali' fonts={`${akaya.variable} ${aksara.variable} ${karla.variable}`} openMs={1700}
      cover={(ctx) => (
        <div className='ba-sky'>
          <CoverText ctx={ctx} button='Masuk' />
          <div className='ba-gate'><Aset n='gapura' /></div><div className='ba-gate ba-right'><Aset n='gapura' /></div><Endek />
        </div>
      )}
    >
      {(ctx) => (
        <><Taburan><Aset n='kamboja' /></Taburan>
        <Isi
          ctx={ctx} salam='Om Swastiastu,' order={['open', 'people', 'photo', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' gaya={{ people: 'silang', story: 'garis', gallery: 'tangga' }}
          before={{ open: <Endek />, events: <Endek />, gift: <Endek /> }}
          atas={{ hero: <Kamboja w={52} />, quote: <Kamboja w={36} />, calendar: <Kamboja w={36} /> }}
          bawah={{
            hero: <p className='ba-aksara' lang='ban-Bali'>ᬭᬳᬚᭂᬂᬭᬯᬸᬄ</p>,
            open: <Kuntum />, story: <Kuntum />, rsvp: <Kuntum />,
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
