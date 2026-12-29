'use client';

import type { CSSProperties, ReactNode } from 'react';
import { Alegreya, Macondo_Swash_Caps, Noto_Sans_Javanese } from 'next/font/google';
import { ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Pasang, Tengah } from '../kit/Adegan';
import Isi, { CoverText } from '../kit/Isi';
import './jawa.css';

// Huruf Latin berekor yang paling dekat dengan lekuk aksara Jawa
const macondo = Macondo_Swash_Caps({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const aksara = Noto_Sans_Javanese({ weight: '400', subsets: ['javanese'], variable: '--f-aksara', preload: false });
const alegreya = Alegreya({ subsets: ['latin'], variable: '--f-body', preload: false });

// Semua gambar adalah foto benda asli berlisensi bebas; asalnya dicatat di ASET.md.
const DIR = '/images/jawa';
const Img = ({ name, w, h, className, lazy = true }: { name: string; w: number; h: number; className?: string; lazy?: boolean }) => (
  <img src={`${DIR}/${name}.webp`} width={w} height={h} alt='' className={className} loading={lazy ? 'lazy' : undefined} decoding='async' draggable={false} />
);

/** Letak lengan terhadap badan, dan sendi bahunya sebagai poros putar */
const ARMS: Record<'arjuna' | 'sembadra', { side: 'kiri' | 'kanan'; w: number; h: number; style: CSSProperties }[]> = {
  arjuna: [
    { side: 'kiri', w: 70, h: 379, style: { left: '-4.73%', top: '29.99%', width: '21.14%', transformOrigin: '31.67% 2.64%' } },
    { side: 'kanan', w: 131, h: 338, style: { left: '70.5%', top: '27.81%', width: '39.59%', transformOrigin: '7.9% 3.14%' } },
  ],
  sembadra: [
    { side: 'kiri', w: 82, h: 385, style: { left: '7.31%', top: '25.04%', width: '21.52%', transformOrigin: '87.77% 2.33%' } },
    { side: 'kanan', w: 65, h: 407, style: { left: '86.74%', top: '21.49%', width: '17.19%', transformOrigin: '66.17% 2.19%' } },
  ],
};

/** Wayang yang lengannya bergerak di sendi bahu, seperti dimainkan dalang */
function Wayang({ name }: { name: 'arjuna' | 'sembadra' }) {
  return (
    <div className={`jw-wayang jw-${name}`}>
      <div className='jw-badan'>
        <Img name={name} w={name === 'arjuna' ? 330 : 380} h={name === 'arjuna' ? 597 : 579} lazy={false} />
        {ARMS[name].map((arm) => (
          <img key={arm.side} src={`${DIR}/${name}-${arm.side}.webp`} width={arm.w} height={arm.h} alt='' style={arm.style} className={`jw-lengan jw-lengan-${arm.side}`} draggable={false} />
        ))}
      </div>
    </div>
  );
}

/** Kamboja berjatuhan: [kiri %, ukuran px, lama detik, mulai detik] */
const PETALS: [number, number, number, number][] = [
  [6, 26, 11, 0], [22, 18, 14, -5], [38, 22, 12, -9], [55, 16, 15, -2], [70, 26, 13, -7], [84, 20, 11, -4], [93, 16, 14, -11],
];
const Hujan = () => (
  <div className='jw-hujan'>
    {PETALS.map(([left, size, time, delay]) => (
      <span key={left} style={{ left: `${left}%`, animationDuration: `${time}s`, animationDelay: `${delay}s` }}>
        <img src={`${DIR}/kamboja.webp`} width={size} height={size} alt='' />
      </span>
    ))}
  </div>
);

/** Roncean kembang yang digantung */
const Ronce = () => (
  <div className='jw-ronce'>
    {[88, 142, 104, 66, 66, 104, 142, 88].map((height, i) => (
      <span key={i} style={{ height, animationDelay: `${i * -0.7}s` }}><img src={`${DIR}/kamboja.webp`} width={30} height={31} alt='' /></span>
    ))}
  </div>
);

const Hiasan = ({ className, children }: { className: string; children?: ReactNode }) => (
  <div className={`jw-hiasan ${className}`} data-hiasan aria-hidden='true'>{children}</div>
);
const Parang = () => <Hiasan className='jw-parang'><i /></Hiasan>;

/** Adat Jawa sebagai pagelaran wayang: kayon dicabut, lakon dimulai, kirab lewat, lalu kayon ditancapkan lagi */
export default function Jawa(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='jawa' fonts={`${macondo.variable} ${aksara.variable} ${alegreya.variable}`} openMs={2600}
      cover={(ctx) => (
        <div className='jw-panggung'>
          <div className='jw-tirai jw-tirai-kiri'><i /></div>
          <div className='jw-tirai jw-tirai-kanan'><i /></div>
          <div className='jw-blencong' />
          <div className='jw-kayon'><Img name='kayon' w={380} h={875} lazy={false} /></div>
          <Hujan />
          <CoverText ctx={ctx} />
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx}
          hero={(
            <div className='jw-lakon' aria-hidden='true'>
              <div className='jw-blencong' />
              <Ronce />
              {ctx.view.isWedding
                ? <><Wayang name='arjuna' /><Wayang name='sembadra' /></>
                : <><Img name='kayon' w={380} h={875} className='jw-tengah' lazy={false} /><Img name='kijang' w={320} h={226} className='jw-kijang jw-kijang-kiri' /><Img name='kijang' w={320} h={226} className='jw-kijang jw-kijang-kanan' /></>}
              <Hujan />
            </div>
          )}
          before={{
            open: <><Parang /><Hiasan className='jw-kembang'><Img name='kamboja-merah' w={300} h={248} /><Img name='melati-tangkai' w={220} h={278} /><p className='jw-aksara' lang='jv-Java'>ꦱꦸꦒꦼꦁꦫꦮꦸꦃ</p></Hiasan></>,
            people: <Parang />,
            events: <Hiasan className='jw-kirab'><i /></Hiasan>,
            count: <Hiasan className='jw-langit'><div><Img name='garuda' w={360} h={380} /></div></Hiasan>,
            gallery: <Parang />,
            gift: <Hiasan className='jw-taman'><Img name='kijang' w={320} h={226} className='jw-kijang' /><Img name='melati-tangkai' w={220} h={278} /><Img name='kijang' w={320} h={226} className='jw-kijang jw-kijang-kanan' /></Hiasan>,
            rsvp: (
              <Hiasan className='jw-punakawan'>
                <div className='jw-blencong' />
                <Img name='kayon' w={380} h={875} className='jw-tancep' />
                {([['gareng', 290, 285], ['petruk', 320, 385], ['semar', 320, 352], ['bagong', 290, 338]] as const).map(([name, w, h]) => (
                  <div key={name} className={`jw-tokoh jw-${name}`}><Img name={name} w={w} h={h} /></div>
                ))}
              </Hiasan>
            ),
          }}
          gaya={{ story: 'garis', gallery: 'rapat' }}
          bawah={{ closing: <Adegan t={30}><Pasang n='kamboja' w={12} x={11} y={4} putar={-30} /><Pasang n='kamboja' w={17} x={24} y={4} putar={16} /><Tengah n='kamboja' w={25} y={4} /></Adegan> }}
          titles={{ story: 'Lakon kami berdua', closing: 'Matur nuwun', count: 'Menuju hari bahagia', gallery: 'Potret kami', rsvp: 'Mohon kabar kehadiran' }}
        />
      )}
    </ThemeShell>
  );
}
