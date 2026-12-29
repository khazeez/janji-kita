'use client';

import { Mulish, Rakkas } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import './minang.css';

// Bergaya khat, seperti tulisan Arab Melayu di surau dan rumah gadang
const rakkas = Rakkas({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const mulish = Mulish({ subsets: ['latin'], variable: '--f-body', preload: false });

const Songket = () => <div className='mi-songket' aria-hidden='true' />;
/** Dinding berukir rumah gadang */
const Ukiran = () => <div className='mi-ukiran' aria-hidden='true' />;
/** Kamelia mengapit kupu-kupu */
const Kembang = () => <Adegan t={38}><Pasang n='kamelia' w={29} x={7} y={1} putar={-7} /><Tengah n='kupu-emas' w={32} y={15} gerak='apung' /></Adegan>;

/** Adat Minang: rumah gadang dari foto lama, ukiran dinding, dan songket pucuk rebung */
export default function Minang(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='minang' fonts={`${rakkas.variable} ${mulish.variable}`} openMs={1500}
      cover={(ctx) => <><div className='mi-marawa' aria-hidden='true'><i /><i /><i /></div><div className='mi-front'><CoverText ctx={ctx} button='Masuk ke rumah' /><div className='mi-foto'><Aset n='rumah-gonjong-2' /></div></div></>}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='kupu-emas' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='samping' gaya={{ people: 'hadap', story: 'nomor', gallery: 'rapat', events: 'tiket' }}
          before={{ open: <Songket />, story: <Ukiran />, events: <Ukiran />, count: <Songket />, gift: <Songket /> }}
          bawah={{
            hero: <Adegan t={86}><Tengah n='rumah-gonjong' w={100} y={-9} /></Adegan>,
            open: <Kembang />, calendar: <Kembang />, rsvp: <Kembang />,
            closing: (
              <Adegan t={98}>
                <Tengah n='rumah-gonjong-2' w={100} y={21} />
                <Pasang n='kamelia' w={38} x={-4} y={-4} putar={-6} />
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
