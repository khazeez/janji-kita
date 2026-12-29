'use client';

import { Bowlby_One, Kumbh_Sans } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import './shinobi.css';

const bowlby = Bowlby_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const kumbh = Kumbh_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

const GELAP = '#0b0c20';

/** Malam terang bulan di sela rumpun bambu */
const Night = () => <div className='sh-malam' aria-hidden='true'><i /><Adegan t={96}><Pasang n='bambu' w={62} x={-24} y={-2} warna={GELAP} /></Adegan></div>;
const Slash = () => <div className='sh-slash' aria-hidden='true' />;
/** Lentera menggantung bertingkat, yang tengah paling rendah */
const Lentera = () => <Adegan t={54}><Pasang n='lentera' w={13} x={10} y={-8} atas gerak='ayun' /><Pasang n='lentera' w={15} x={26} y={-3} atas gerak='ayun' d={-.7} /><Tengah n='lentera' w={18} y={3} atas gerak='ayun' d={-2} /></Adegan>;
const Bintang = () => <Adegan t={26}><Pasang n='shuriken' w={12} x={17} y={6} putar={-18} /><Tengah n='shuriken' w={24} y={3} /></Adegan>;
const Bambu = () => <Adegan t={46}><Pasang n='bambu' w={48} x={-6} y={-2} warna='#3c4080' /></Adegan>;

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
          <CoverText ctx={ctx} button='Buka pesan rahasia'><div className='sh-star'><Aset n='shuriken' /></div></CoverText>
        </>
      )}
    >
      {(ctx) => (
        <><Taburan gaya='kelip'><Aset n='shuriken' /></Taburan>
        <Isi
          ctx={ctx} order={['open', 'people', 'photo', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='samping' gaya={{ people: 'silang', story: 'garis', gallery: 'tangga', events: 'tiket' }}
          hero={<Night />} before={{ story: <Slash />, events: <Slash />, gift: <Slash /> }}
          atas={{ people: <Lentera />, count: <Bintang />, rsvp: <Lentera /> }}
          bawah={{
            calendar: <Bambu />,
            closing: (
              <Adegan t={100} className='sh-purnama'>
                {ctx.view.isWedding ? <Tengah n='sejoli-jalan' w={42} y={3} warna={GELAP} /> : <Tengah n='lampion' w={26} y={24} gerak='ayun' />}
                <Pasang n='bambu' w={62} x={-24} y={-2} warna={GELAP} />
              </Adegan>
            ),
          }}
          titles={{ story: 'Gulungan rahasia', closing: 'Misi selesai', events: 'Misi utama', count: 'Waktu tersisa', gallery: 'Jejak kami', gift: 'Kirim bekal', rsvp: 'Terima misi ini?' }}
        /></>
      )}
    </ThemeShell>
  );
}
