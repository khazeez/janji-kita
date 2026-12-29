'use client';

import { Aladin, Amiri, Readex_Pro } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import './islami.css';

// Huruf Latin bergaya khat untuk nama dan judul; Amiri untuk tulisan Arabnya
const aladin = Aladin({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const amiri = Amiri({ weight: '700', subsets: ['arabic'], variable: '--f-arab', preload: false });
const readex = Readex_Pro({ subsets: ['latin'], variable: '--f-body', preload: false });

const Bismillah = () => <p className='is-bismillah' lang='ar' dir='rtl'>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>;

const Ubin = () => <div className='is-tile' aria-hidden='true' />;

/** Buket menjuntai dari kedua sudut atas, atau tumbuh dari kedua sudut bawah */
const Buket = ({ w = 40, bawah = false }: { w?: number; bawah?: boolean }) => (
  <Adegan t={w * .92}><Pasang n='buket' w={w} x={-2} y={-2} balik jungkir={bawah} atas={!bawah} /></Adegan>
);

/** Islami: pintu berubin bintang yang terbuka ke taman bunga */
export default function Islami(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='islami' fonts={`${aladin.variable} ${amiri.variable} ${readex.variable}`} openMs={1600}
      cover={(ctx) => (
        <div className='is-gate'>
          <div className='is-door' aria-hidden='true' /><div className='is-door is-right' aria-hidden='true' />
          <CoverText ctx={ctx} button='Buka pintu'><Bismillah /></CoverText>
          <div className='is-bunga'><Adegan t={42}><Pasang n='buket' w={46} x={-3} y={-3} balik jungkir /></Adegan></div>
        </div>
      )}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='kupu-biru' /></Taburan>
        <Isi
          ctx={ctx} salam='Assalamu’alaikum Wr. Wb.' order={['open', 'people', 'photo', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='zoom' gaya={{ people: 'hadap', story: 'kartu', gallery: 'rol' }}
          before={{ quote: <Ubin />, events: <Ubin />, gallery: <Ubin /> }}
          atas={{ hero: <><Buket w={52} /><Bismillah /></>, story: <Buket w={34} /> }}
          bawah={{
            open: <Adegan t={24}><Tengah n='cincin' w={30} y={5} /><Pasang n='kupu-biru' w={15} x={13} y={6} gerak='apung' /></Adegan>,
            calendar: <Buket bawah />, rsvp: <Buket bawah />,
            closing: (
              <Adegan t={104} className='is-malam'>
                {ctx.view.isWedding ? <Tengah n='sejoli-gaun' w={46} y={4} warna='#0b2f3d' /> : <Tengah n='kupu-biru' w={40} y={42} gerak='apung' />}
                <Pasang n='buket' w={48} x={-4} y={-3} balik jungkir />
              </Adegan>
            ),
          }}
          quote={{ text: 'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.', source: 'QS. Ar-Rum: 21' }}
          titles={{ story: 'Kisah dua hati', closing: 'Sampai jumpa, insya Allah', events: 'Waktu dan tempat', count: 'Insya Allah dalam', rsvp: 'Konfirmasi kehadiran' }}
        /></>
      )}
    </ThemeShell>
  );
}
