'use client';

import { Aladin, Amiri, Readex_Pro } from 'next/font/google';
import { Tulis, Hias, ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText } from '../kit/Isi';
import Adegan, { Pojok, Semat, Sudut, Tengah } from '../kit/Adegan';
import './islami.css';
import './varian.css';

// Huruf Latin bergaya khat untuk nama dan judul; Amiri untuk tulisan Arabnya
const aladin = Aladin({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const amiri = Amiri({ weight: '700', subsets: ['arabic'], variable: '--f-arab', preload: false });
const readex = Readex_Pro({ subsets: ['latin'], variable: '--f-body', preload: false });

const Bismillah = () => <Tulis el='bismillah' className='is-bismillah' lang='ar' dir='rtl'>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Tulis>;

/** Sulur bunga dari album Mughal, selebar halaman */
const Sulur = () => <Hias el='sulur' className='is-sulur' />;

/** Islami: jendela lengkung yang terbuka ke taman Taj Mahal, bangunan yang lahir dari kisah cinta */
export default function Islami(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='islami' fonts={`${aladin.variable} ${amiri.variable} ${readex.variable}`} openMs={1500}
      cover={(ctx) => (
        <div className='is-gate' data-latar='true'>
          <CoverText ctx={ctx} button='Buka jendela'><Bismillah /><Hias el='jendela' className='is-jendela'><i /></Hias></CoverText>
          <Hias el='rimbun' className='is-rimbun'><Pojok n='dahan-persik' w={56} di='kanan-atas' /><Pojok n='dahan-persik' w={42} di='kiri-atas' /></Hias>
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx} salam='Assalamu’alaikum Wr. Wb.' order={['open', 'people', 'photo', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='naik' judul='rapat' gaya={{ people: 'hadap', story: 'kelok', gallery: 'sampul', events: 'angka', calendar: 'pekan', count: 'lingkar' }} semat={<Semat n='semat-islami' />}
          hero={<><Pojok n='dahan-persik' w={56} di='kanan-atas' /><Pojok n='dahan-persik' w={42} di='kiri-atas' /><Bismillah /></>}
          before={{ photo: <Sudut n='sisi-islami' w={27} />, events: <Sulur />, count: <Sudut n='sisi-islami-2' w={25} sisi='kiri' />, gift: <Sudut n='sisi-islami' w={26} />, rsvp: <Sulur /> }}
          atas={{ story: <Adegan t={71} className='is-dahan'><Tengah n='layang-layang' w={100} /></Adegan> }}
          bawah={{
            hero: <Adegan t={98}><Tengah n='taman-taj' w={100} y={-3} /></Adegan>,
            quote: <Hias el='bulan' className='is-bulan' />,
            closing: <Adegan t={134} className='is-senja'>{ctx.view.isWedding ? <Tengah n='sejoli-gaun' w={40} x={-20} y={5} warna='#13283c' /> : <Tengah n='kupu-biru' w={26} x={-22} y={18} gerak='apung' />}</Adegan>,
          }}
          quote={{ text: 'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.', source: 'QS. Ar-Rum: 21' }}
          titles={{ story: 'Kisah dua hati', closing: 'Sampai jumpa, insya Allah', events: 'Waktu dan tempat', count: 'Insya Allah dalam', rsvp: 'Konfirmasi kehadiran' }}
        />
      )}
    </ThemeShell>
  );
}
