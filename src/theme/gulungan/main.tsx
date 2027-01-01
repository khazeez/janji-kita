'use client';

import { Kaushan_Script, Libre_Caslon_Text } from 'next/font/google';
import { Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Sudut, Tengah } from '../kit/Adegan';
import './gulungan.css';
import './varian.css';

const kaushan = Kaushan_Script({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const caslon = Libre_Caslon_Text({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

/** Dahan sakura besar dari kanan, dibalas dahan kecil dari kiri */
const Sakura = ({ w = 66 }: { w?: number }) => <Adegan t={w * .8}><Tengah n='sakura' w={w} x={50 - w / 2 + 3} y={-3} jungkir atas /><Tengah n='sakura' w={w * .5} x={w / 4 - 53} y={-2} balik jungkir atas /></Adegan>;
const Bangau = () => <Adegan t={46}><Tengah n='bangau' w={44} x={-14} y={2} gerak='apung' /></Adegan>;

/** Gulungan pesan: kertas washi terbuka di antara dua batang kayu */
export default function Gulungan(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='gulungan' fonts={`${kaushan.variable} ${caslon.variable}`} openMs={1700}
      cover={(ctx) => (
        <div className='gu-table' data-latar='true'>
          <Hias el='sheet' latar className='gu-sheet'><Adegan t={34}><Pasang n='sakura' w={40} x={-5} y={-3} balik jungkir atas /></Adegan></Hias>
          <Hias el='rod' className='gu-rod' /><Hias el='rod_bottom' className='gu-rod gu-bottom' />
          <CoverText ctx={ctx} button='Buka gulungan' />
        </div>
      )}
    >
      {(ctx) => (
        <><Taburan><Aset n='sakura-kuntum' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='lipat' judul='naik' gaya={{ people: 'silang', story: 'nomor', gallery: 'tangga', events: 'jam', calendar: 'sobek', count: 'besar' }}
          before={{
            people: <Sudut n='kipas' w={34} x={8} y={66} putar={-18} />, story: <Sudut n='koi' w={24} x={2} y={74} sisi='kiri' gerak='apung' />,
            count: <Sudut n='bangau' w={34} x={3} y={62} gerak='apung' />, gift: <Sudut n='kipas' w={32} x={8} y={66} putar={-18} sisi='kiri' />, rsvp: <Sudut n='kimono' w={21} x={-3} y={82} />,
          }}
          atas={{
            hero: <Sakura />, gallery: <Sakura w={48} />,
            events: <Adegan t={34}><Tengah n='lampion' w={17} x={32} y={-1} atas gerak='ayun' /><Tengah n='lampion' w={11} x={14} y={-1} atas gerak='ayun' d={-.7} /></Adegan>,
          }}
          bawah={{
            hero: <Bangau />,
            closing: <Adegan t={98} className='gu-danau'><Tengah n='torii' w={76} y={5} /><Pasang n='bambu' w={40} x={-15} y={-2} warna='#1d1a16' /></Adegan>,
          }}
          titles={{ story: 'Bab demi bab', closing: 'Tamat, untuk sementara', events: 'Isi pesan', count: 'Matahari terbit lagi dalam', gallery: 'Lukisan kenangan', gift: 'Titip hadiah', rsvp: 'Kirim balasan' }}
        /></>
      )}
    </ThemeShell>
  );
}
