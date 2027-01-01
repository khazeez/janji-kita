'use client';

import { Grenze_Gotisch, Spectral } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Pojok, Semat, Sudut, Tengah } from '../kit/Adegan';
import './katolik.css';
import './varian.css';

const grenze = Grenze_Gotisch({ subsets: ['latin'], variable: '--f-display', preload: false });
const spectral = Spectral({ weight: ['400', '600'], subsets: ['latin'], variable: '--f-body', preload: false });

/** Katolik: mawar merah, magnolia, dan sepasang cincin dalam lengkung lancip */
export default function Katolik(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='katolik' fonts={`${grenze.variable} ${spectral.variable}`} openMs={1500}
      cover={(ctx) => <div className='ka-malam' data-latar='true'><div className='ka-bunga'><Pojok n='buket-katolik' w={74} di='kanan-atas' /><Pojok n='buket-katolik' w={52} di='kiri-bawah' /></div><CoverText ctx={ctx} /></div>}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='merpati' /></Taburan>
        <Isi
          ctx={ctx} salam='Salam damai sejahtera,' order={['open', 'people', 'photo', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='buka' judul='rapat' gaya={{ people: 'silang', story: 'nomor', gallery: 'sampul', events: 'angka', count: 'besar' }}
          semat={<Semat n='semat-katolik' />}
          hero={<><Pojok n='buket-katolik' w={72} di='kanan-atas' /><Pojok n='buket-katolik' w={52} di='kiri-bawah' /></>}
          before={{
            people: <Sudut n='sisi-katolik' w={24} sisi='kiri' />, story: <Sudut n='sisi-katolik-2' w={24} />, calendar: <Sudut n='sisi-katolik' w={24} sisi='kiri' />,
            gallery: <Sudut n='sisi-katolik-2' w={24} />, rsvp: <Sudut n='sisi-katolik' w={24} sisi='kiri' />,
          }}
          atas={{ quote: <Adegan t={15}><Tengah n='cincin' w={23} y={1} /></Adegan> }}
          bawah={{
            closing: (
              <Adegan t={104} className='ka-lengkung'>
                {ctx.view.isWedding ? <Tengah n='sejoli-berdiri' w={56} y={3} warna='#23253f' /> : <Tengah n='merpati' w={42} y={40} gerak='apung' />}
                <Pasang n='buket-katolik' w={44} jungkir balik />
              </Adegan>
            ),
          }}
          quote={{ text: 'Air yang banyak tak dapat memadamkan cinta, sungai-sungai tak dapat menghanyutkannya.', source: 'Kidung Agung 8:7' }}
          titles={{ story: 'Kisah kami', closing: 'Sampai jumpa di hari itu', events: 'Perayaan kami', gift: 'Tanda kasih', rsvp: 'Kehadiran Anda' }}
        /></>
      )}
    </ThemeShell>
  );
}
