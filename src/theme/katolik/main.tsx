'use client';

import { Grenze_Gotisch, Spectral } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Isi, { CoverText, Taburan } from '../kit/Isi';
import Adegan, { Aset, Pasang, Tengah } from '../kit/Adegan';
import './katolik.css';

const grenze = Grenze_Gotisch({ subsets: ['latin'], variable: '--f-display', preload: false });
const spectral = Spectral({ weight: ['400', '600'], subsets: ['latin'], variable: '--f-body', preload: false });

/** Rangkaian bunga: satu mawar besar di tengah, diapit magnolia */
const Rangkaian = () => <Adegan t={50}><Pasang n='magnolia' w={41} x={7} y={3} putar={-8} /><Tengah n='mawar-merah' w={34} y={1} /></Adegan>;

/** Katolik: mawar merah, magnolia, dan sepasang cincin dalam lengkung lancip */
export default function Katolik(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='katolik' fonts={`${grenze.variable} ${spectral.variable}`} openMs={1500}
      cover={(ctx) => <div className='ka-malam'><div className='ka-bunga'><Rangkaian /></div><CoverText ctx={ctx} /></div>}
    >
      {(ctx) => (
        <><Taburan gaya='lintas'><Aset n='merpati' /></Taburan>
        <Isi
          ctx={ctx} salam='Salam damai sejahtera,' order={['open', 'people', 'photo', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
          masuk='pudar' gaya={{ people: 'silang', story: 'nomor', gallery: 'rapat' }}
          atas={{ quote: <Adegan t={24}><Tengah n='cincin' w={38} y={2} /></Adegan> }}
          bawah={{
            hero: <Rangkaian />,
            open: <Adegan t={26}><Pasang n='merpati' w={27} x={19} y={3} gerak='apung' /></Adegan>,
            story: <Adegan t={32}><Pasang n='magnolia' w={38} x={-9} y={1} putar={-10} /><Tengah n='magnolia' w={34} /></Adegan>,
            calendar: <Rangkaian />,
            rsvp: <Rangkaian />,
            closing: (
              <Adegan t={104} className='ka-lengkung'>
                {ctx.view.isWedding ? <Tengah n='sejoli-berdiri' w={56} y={3} warna='#23253f' /> : <Tengah n='merpati' w={42} y={40} gerak='apung' />}
                <Pasang n='mawar-merah' w={33} x={-3} y={-3} putar={-5} />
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
