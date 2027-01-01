'use client';

import { Mulish, Rakkas } from 'next/font/google';
import { Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Semat, Sudut, Tengah } from '../kit/Adegan';
import './minang.css';
import './varian.css';

// Bergaya khat, seperti tulisan Arab Melayu di surau dan rumah gadang
const rakkas = Rakkas({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const mulish = Mulish({ subsets: ['latin'], variable: '--f-body', preload: false });

const Songket = () => <Hias el='songket' className='mi-songket' />;
/** Dinding berukir rumah gadang */
const Ukiran = () => <Hias el='ukiran' className='mi-ukiran' />;
/** Adat Minang: rumah gadang dari foto lama, ukiran dinding, dan songket pucuk rebung */
export default function Minang(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='minang' fonts={`${rakkas.variable} ${mulish.variable}`} openMs={1500}
      cover={(ctx) => <><Hias el='marawa' className='mi-marawa'><i /><i /><i /></Hias><div className='mi-front' data-latar='true'><CoverText ctx={ctx} button='Masuk ke rumah' /><Hias el='rumah' className='mi-foto'><Aset n='rumah-gonjong-2' /></Hias></div></>}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='kupu-emas' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='samping' judul='naik' gaya={{ people: 'silang', story: 'nomor', gallery: 'rapat', events: 'angka', calendar: 'pekan', count: 'besar' }} semat={<Semat n='semat-minang' />}
          before={{
            open: <Songket />, people: <Sudut n='sisi-minang' w={24} />, story: <Sudut n='sisi-minang-2' w={24} sisi='kiri' />, events: <Ukiran />,
            calendar: <Sudut n='sisi-minang' w={24} />, gallery: <Sudut n='sisi-minang-2' w={24} sisi='kiri' />, rsvp: <Sudut n='sisi-minang' w={24} />, closing: <Songket />,
          }}
          bawah={{
            hero: <Adegan t={86}><Tengah n='rumah-gonjong' w={100} y={-9} /></Adegan>,
            closing: (
              <Adegan t={98}>
                <Tengah n='rumah-gonjong-2' w={100} y={21} />
                <Pasang n='buket-minang' w={44} jungkir balik />
                {ctx.view.isWedding && <Tengah n='sejoli-gaun' w={34} y={2} warna='#4c0b12' />}
              </Adegan>
            ),
          }}
          titles={{ closing: 'Tarimo kasih', events: 'Alek kami', count: 'Menanti hari baik', rsvp: 'Kabari kami' }}
        /></>
      )}
    </ThemeShell>
  );
}
