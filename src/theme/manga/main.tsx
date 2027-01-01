'use client';

import type { ReactNode } from 'react';
import { Dela_Gothic_One, Shantell_Sans } from 'next/font/google';
import { Hias, Tulis, useEl, ThemeShell, type ThemeProps } from '../kit';
import Adegan, { Tengah } from '../kit/Adegan';
import Isi, { CoverText } from '../kit/Isi';
import './manga.css';

const dela = Dela_Gothic_One({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const shantell = Shantell_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

// Gambar tinta CC0 dari Openclipart; asalnya dicatat di ASET.md.
const Img = ({ name, w, h, lazy = true }: { name: string; w: number; h: number; lazy?: boolean }) => (
  <img {...useEl(`h-gambar_${name}`)} src={`/images/manga/${name}.webp`} width={w} height={h} alt='' className={`mg-${name}`} loading={lazy ? 'lazy' : undefined} decoding='async' draggable={false} />
);

/** Panel komik: bingkai tinta miring, dengan garis kecepatan atau titik screentone di belakang tokohnya */
const Panel = ({ className, tone = 'kilat', children }: { className: string; tone?: 'kilat' | 'titik'; children: ReactNode }) => (
  <Hias el={`panel${className.split(' ').at(-1)!.replace('mg', '')}`} className={`mg-panel ${className}`}><div className='mg-isi'><i className={`mg-${tone}`} />{children}</div></Hias>
);
const Hiasan = ({ className, children }: { className: string; children?: ReactNode }) => (
  <Hias el={className.replace('mg-', '')} className={`mg-hiasan ${className}`} data-hiasan>{children}</Hias>
);
/** Tulisan bunyi seperti di komik Jepang */
const Bunyi = ({ jp, children }: { jp: string; children: string }) => (
  <Hiasan className='mg-bunyi'><Tulis as='b' el='h-bunyi_teks'>{children}</Tulis><Tulis as='span' el='h-bunyi_jepang'>{jp}</Tulis></Hiasan>
);
const Balon = ({ className, children }: { className: string; children: string }) => (
  <Hias el='balon' className={`mg-ucap ${className}`}><Img name='balon' w={340} h={310} /><Tulis as='b' el='h-balon_teks'>{children}</Tulis></Hias>
);

/** Kelopak jatuh: [kiri %, ukuran px, lama detik, mulai detik] */
const PETALS: [number, number, number, number][] = [[8, 20, 9, 0], [27, 13, 12, -6], [46, 17, 10, -3], [66, 12, 13, -9], [80, 21, 9, -5], [93, 14, 11, -2]];
const Kelopak = () => (
  <Hias el='kelopak' className='mg-kelopak'>
    {PETALS.map(([left, size, time, delay]) => (
      <span key={left} style={{ left: `${left}%`, animationDuration: `${time}s`, animationDelay: `${delay}s` }}>
        <img src='/images/manga/kembang.webp' width={size} height={size} alt='' />
      </span>
    ))}
  </Hias>
);

/** Komik manga hitam putih: panel miring, garis kecepatan, screentone, dan balon kata */
export default function Manga(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='manga' fonts={`${dela.variable} ${shantell.variable}`} openMs={1700}
      cover={({ view, ...ctx }) => (
        <div className='mg-sampul' data-latar='true'>
          <Hias as='i' el='titik' latar className='mg-titik mg-dasar' />
          <Panel className='mg-atas'>
            {view.isWedding ? <Img name='pria' w={480} h={796} lazy={false} /> : <Img name='teman-pria' w={340} h={555} lazy={false} />}
          </Panel>
          <Panel className='mg-bawah' tone='titik'>
            {view.isWedding ? <Img name='wanita' w={560} h={371} lazy={false} /> : <Img name='teman-wanita' w={340} h={554} lazy={false} />}
          </Panel>
          <CoverText ctx={{ view, ...ctx }} button='Buka ceritanya' />
          <Hias el='taraa' className='mg-taraa'><i className='mg-kilat' /><Img name='ledakan' w={420} h={193} lazy={false} /><Tulis as='b' el='h-taraa_teks'>TARAA!</Tulis></Hias>
        </div>
      )}
    >
      {(ctx) => (
        <Isi
          ctx={ctx}
          hero={(
            <Hias el='halaman' className='mg-halaman'>
              <Hias as='i' el='kilat' latar='hilang' className='mg-kilat mg-pusat' />
              <Kelopak />
              {ctx.view.isWedding ? (
                <>
                  <Panel className='mg-mata mg-mata-1' tone='titik'><Img name='mata-pria' w={420} h={139} lazy={false} /></Panel>
                  <Panel className='mg-mata mg-mata-2' tone='titik'><Img name='mata-wanita' w={420} h={132} lazy={false} /></Panel>
                  <Panel className='mg-kiri'><Img name='pria' w={480} h={796} lazy={false} /></Panel>
                  <Panel className='mg-kanan' tone='titik'><Img name='wanita' w={560} h={371} lazy={false} /></Panel>
                  <Tulis as='b' el='h-deg' className='mg-deg'>{'DEG\nDEG'}</Tulis>
                </>
              ) : (
                <>
                  <Img name='sakura' w={360} h={329} lazy={false} />
                  <Panel className='mg-kiri'><Img name='teman-pria' w={340} h={555} lazy={false} /></Panel>
                  <Panel className='mg-kanan' tone='titik'><Img name='teman-wanita' w={340} h={554} lazy={false} /></Panel>
                  <Tulis as='b' el='h-deg' className='mg-deg'>ASYIK!</Tulis>
                </>
              )}
            </Hias>
          )}
          before={{
            open: <Hiasan className='mg-dahan'><Img name='sakura' w={360} h={329} /></Hiasan>,
            people: <Bunyi jp='ドキドキ'>Deg-degan</Bunyi>,
            events: <Bunyi jp='ジャーン'>Jreng jreng</Bunyi>,
            gallery: <Bunyi jp='パシャッ'>Cekrek!</Bunyi>,
            gift: <Hiasan className='mg-bunga'><i className='mg-titik' /><Img name='mawar' w={260} h={368} /></Hiasan>,
            rsvp: (
              <Hiasan className='mg-geng'>
                <Hias as='i' el='kilat' latar='hilang' className='mg-kilat mg-pusat' />
                <Img name='teman-pria' w={340} h={555} /><Img name='teman-wanita' w={340} h={554} />
                <Balon className='mg-ucap-1'>Datang, ya!</Balon>
              </Hiasan>
            ),
          }}
          judul='cap' gaya={{ story: 'kartu', gallery: 'film', events: 'tumpuk', calendar: 'sobek' }}
          bawah={{ closing: <Adegan t={110}><Tengah n='mawar-merah' w={84} x={16} y={-14} putar={-10} /></Adegan> }}
          titles={{ story: 'Kilas balik', closing: 'Bersambung...', people: ctx.view.isWedding ? 'Tokoh utama' : undefined, events: 'Jadwal acara', count: 'Bab puncak dimulai dalam', gallery: 'Potongan cerita', rsvp: 'Kamu ikut di bab ini?' }}
        />
      )}
    </ThemeShell>
  );
}
