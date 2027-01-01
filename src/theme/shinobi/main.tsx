'use client';

import { Bowlby_One, Kumbh_Sans } from 'next/font/google';
import { Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Sudut, Tengah } from '../kit/Adegan';
import './shinobi.css';
import './varian.css';

const bowlby = Bowlby_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const kumbh = Kumbh_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

const GELAP = '#0b0c20';

/** Malam terang bulan di sela rumpun bambu */
const Night = () => <Hias el='malam' latar className='sh-malam'><Hias as='i' el='bulan' latar='hilang' /><Adegan t={96}><Pasang n='bambu' w={62} x={-24} y={-2} warna={GELAP} /></Adegan></Hias>;
const Slash = () => <Hias el='slash' className='sh-slash' />;
/** Tiga lentera menggantung di satu sisi, makin jauh makin kecil */
const Lentera = () => <Adegan t={34}><Tengah n='lentera' w={17} x={-37} y={-4} atas gerak='ayun' /><Tengah n='lentera' w={12} x={-20} y={-7} atas gerak='ayun' d={-.7} /><Tengah n='lentera' w={9} x={-8} y={-5} atas gerak='ayun' d={-2} /></Adegan>;
/** Malam ninja: bulan besar di sela bambu, layar terbelah satu tebasan */
export default function Shinobi(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='shinobi' fonts={`${bowlby.variable} ${kumbh.variable}`} openMs={1300}
      cover={(ctx) => (
        <>
          <div className='sh-half'><Night /></div>
          <div className='sh-half sh-low'><Night /></div>
          <Slash />
          <CoverText ctx={ctx} button='Buka pesan rahasia'><Hias el='bintang' className='sh-star'><Aset n='shuriken' /></Hias></CoverText>
        </>
      )}
    >
      {(ctx) => (
        <><Taburan gaya='kelip'><Aset n='shuriken' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='samping' judul='sapu' gaya={{ people: 'silang', story: 'garis', gallery: 'film', events: 'angka', calendar: 'pekan', count: 'kotak' }}
          hero={<Night />} before={{ story: <Slash />, events: <Slash />,
            photo: <Sudut n='katana' w={36} x={5} y={70} />, calendar: <Sudut n='shuriken' warna='#d62c33' w={30} x={12} y={64} gerak='putar' />, count: <Sudut n='maple' w={22} x={4} y={70} putar={-20} />, gallery: <Sudut n='shuriken' w={28} x={11} y={64} sisi='kiri' gerak='putar' />, gift: <Slash />,
          }}
          atas={{ people: <Lentera />, rsvp: <Lentera /> }}
          bawah={{
            closing: (
              <Adegan t={100} className='sh-purnama'>
                {ctx.view.isWedding ? <Tengah n='sejoli-jalan' w={42} y={3} warna={GELAP} /> : <Tengah n='lampion' w={26} y={24} gerak='ayun' />}
                <Tengah n='pagoda' w={34} x={-30} y={1} warna={GELAP} /><Tengah n='bambu' w={62} x={43} y={-2} warna={GELAP} />
              </Adegan>
            ),
          }}
          titles={{ story: 'Gulungan rahasia', closing: 'Misi selesai', events: 'Misi utama', count: 'Waktu tersisa', gallery: 'Jejak kami', gift: 'Kirim bekal', rsvp: 'Terima misi ini?' }}
        /></>
      )}
    </ThemeShell>
  );
}
