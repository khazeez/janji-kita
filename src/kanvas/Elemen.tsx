'use client';

import { memo, type CSSProperties, type ReactNode } from 'react';
import type { Elemen, ElTeks, Foto } from '@/lib/dokumen';
import { KELUARGA } from '@/theme/kit/hurufTempelan';
import { JALUR, lb, sudutBentuk } from './bentuk';
import Fungsi, { type IsiKanvas } from './Fungsi';
import Hidup, { PerKata } from './Hidup';
import { fotoBingkai, inisialBingkai, isianTeks } from './isian';

const RATA = { kiri: 'left', tengah: 'center', kanan: 'right' } as const;

/** Foto di dalam wadahnya. `l` dan `t`: ukuran wadah, untuk foto yang diputar tegak. */
function GambarFoto({ foto, l, t, alt }: { foto: Foto; l: number; t: number; alt: string }) {
  const miring = foto.putar === 90 || foto.putar === 270;
  const titik = `${foto.x}% ${foto.y}%`;
  return (
    <span style={{ width: lb(miring ? t : l), height: lb(miring ? l : t), transform: `translate(-50%, -50%) rotate(${foto.putar || 0}deg) scale(${foto.balikx ? -1 : 1}, ${foto.baliky ? -1 : 1})` }}>
      <img
        src={foto.src} alt={alt} draggable={false} loading='lazy' decoding='async'
        style={{ objectFit: foto.utuh ? 'contain' : 'cover', objectPosition: titik, transform: foto.zoom > 1 ? `scale(${foto.zoom})` : undefined, transformOrigin: titik }}
      />
    </span>
  );
}

const gayaTeks = (e: ElTeks): CSSProperties => ({
  fontFamily: KELUARGA[e.huruf], fontSize: lb(e.ukuran), fontWeight: e.tebal || 400, fontStyle: e.miring ? 'italic' : undefined, textAlign: RATA[e.rata], lineHeight: e.jarak ?? 1.3,
  letterSpacing: e.renggang ? `${e.renggang}em` : undefined, color: e.warna, textTransform: e.besar ? 'uppercase' : undefined, textShadow: e.bayang ? '0 .06em .25em rgb(0 0 0 / .45)' : undefined,
  ...(e.garis && { WebkitTextStroke: `${lb(e.tebalgaris ?? 0.5)} ${e.garis}`, paintOrder: 'stroke fill', ...(e.hampa && { color: 'transparent' }) }),
  ...(e.latar && { background: e.latar, padding: '.3em .6em', borderRadius: '.25em' }),
});

function Isi({ e, isi, penyunting }: { e: Elemen; isi: IsiKanvas; penyunting?: ReactNode }) {
  switch (e.jenis) {
    case 'teks': {
      const tulisan = isianTeks(e, isi) || (isi.editor ? 'Tulis di sini' : '');
      const dalam = penyunting || (e.masuk === 'kata' ? <PerKata isi={tulisan} /> : tulisan);
      const akun = !isi.editor && (e.isian === 'ig1' || e.isian === 'ig2') && tulisan.slice(1);
      return <div className='kv-teks' style={gayaTeks(e)}>{akun ? <a href={`https://instagram.com/${encodeURIComponent(akun)}`} target='_blank' rel='noopener noreferrer'>{dalam}</a> : dalam}</div>;
    }
    case 'gambar': return <div className='kv-foto' data-mono={e.mono} style={e.bayang ? { boxShadow: '0 1.2em 2.4em -1em rgb(0 0 0 / .45)' } : undefined}><GambarFoto foto={e.foto} l={e.l} t={e.t} alt={e.nama || 'Foto'} /></div>;
    case 'aset': {
      const src = `/images/aset/${e.aset}.webp`;
      const balik = e.balik ? 'scaleX(-1)' : undefined;
      if (e.warna) return <div className='kv-aset' style={{ background: e.warna, mask: `url(${src}) center / contain no-repeat`, WebkitMask: `url(${src}) center / contain no-repeat`, transform: balik }} />;
      return <img className='kv-aset' src={src} alt='' draggable={false} loading='lazy' decoding='async' style={{ transform: balik }} />;
    }
    case 'bentuk': case 'bingkai': {
      const jalur = JALUR[e.bentuk];
      const tebal = e.garis ? e.tebalgaris ?? 0.5 : 0;
      const foto = e.jenis === 'bingkai' ? fotoBingkai(e, isi) : undefined;
      const inisial = e.jenis === 'bingkai' && !foto ? inisialBingkai(e, isi) : '';
      const mono = e.jenis === 'bingkai' && e.mono;
      const gambar = inisial ? <b className='kv-inisial' style={{ fontSize: lb(Math.min(e.l, e.t) * 0.5), color: e.garis }}>{inisial}</b> : foto && <GambarFoto foto={foto} l={e.bentuk === 'polaroid' ? e.l * 0.88 : e.l} t={e.bentuk === 'polaroid' ? e.t * 0.78 : e.t} alt={e.nama || 'Foto'} />;
      if (e.bentuk === 'garis') return <div style={{ height: '100%', background: e.warna || e.garis }} />;
      if (e.bentuk === 'polaroid') {
        return (
          <div className='kv-foto' style={{ overflow: 'visible', background: e.garis || '#ffffff', boxShadow: '0 .5em 1.5em -.5em rgb(0 0 0 / .4)' }}>
            <div className='kv-foto' style={{ inset: '6% 6% 16%', background: e.warna }} data-mono={mono || undefined}>{gambar}</div>
          </div>
        );
      }
      if (!jalur) {
        const radius = sudutBentuk(e.bentuk, e.radius);
        return (
          <>
            <div className='kv-foto' data-mono={mono || undefined} style={{ borderRadius: radius, background: e.warna, boxShadow: e.jenis === 'bingkai' && e.bayang ? '0 1.2em 2.4em -1em rgb(0 0 0 / .45)' : undefined }}>{gambar}</div>
            {tebal > 0 && <div className='kv-tepi' style={{ borderRadius: radius, border: `${lb(tebal)} solid ${e.garis}` }} />}
          </>
        );
      }
      return (
        <>
          {gambar && <svg width='0' height='0' style={{ position: 'absolute' }} aria-hidden='true'><clipPath id={`p-${e.id}`} clipPathUnits='objectBoundingBox'><path d={jalur} /></clipPath></svg>}
          <svg className='kv-tepi' viewBox='0 0 1 1' preserveAspectRatio='none' aria-hidden='true' style={e.jenis === 'bingkai' && e.bayang ? { filter: 'drop-shadow(0 .6em .8em rgb(0 0 0 / .35))' } : undefined}><path d={jalur} fill={e.warna || 'none'} /></svg>
          {gambar && <div className='kv-foto' data-mono={mono || undefined} style={{ clipPath: `url(#p-${e.id})` }}>{gambar}</div>}
          {tebal > 0 && <svg className='kv-tepi' viewBox='0 0 1 1' preserveAspectRatio='none' aria-hidden='true'><path d={jalur} fill='none' stroke={e.garis} vectorEffect='non-scaling-stroke' strokeLinejoin='round' style={{ strokeWidth: lb(tebal) }} /></svg>}
        </>
      );
    }
    case 'fungsi': return <Fungsi e={e} isi={isi} />;
  }
}

/** Tulisan dan blok berfungsi tingginya mengikuti isinya; yang lain persis seperti diatur */
export const tinggiIkutIsi = (e: Elemen) => e.jenis === 'teks' || e.jenis === 'fungsi';

interface Props { e: Elemen; isi: IsiKanvas; geser?: number; penyunting?: ReactNode; /** Menempel di tepi atas dan bawah layar */ lengket?: readonly [boolean, boolean] }
export default memo(function ElemenKanvas({ e, isi, geser = 0, penyunting, lengket: [atas, bawah] = [false, false] }: Props) {
  if (e.sembunyi && !isi.editor) return null;
  return (
    <div
      className='kv-el' data-el={e.id}
      style={{
        left: lb(e.x), top: atas || bawah ? `calc(var(--lb) * ${e.y} + var(--sisa) * ${atas ? -0.5 : 0.5})` : lb(e.y + geser), width: lb(e.l),
        height: tinggiIkutIsi(e) ? undefined : atas && bawah ? `calc(var(--lb) * ${e.t} + var(--sisa))` : lb(e.t), rotate: e.putar ? `${e.putar}deg` : undefined,
        opacity: e.pudar, visibility: e.sembunyi ? 'hidden' : undefined,
      }}
    >
      <Hidup a={e} diam={isi.editor || isi.diam}><Isi e={e} isi={isi} penyunting={penyunting} /></Hidup>
    </div>
  );
});
