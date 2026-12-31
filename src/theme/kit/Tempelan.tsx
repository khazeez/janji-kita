import type { CSSProperties } from 'react';
import type { Susunan, Tempelan as Item } from '@/lib/susunan';
import { UKURAN } from './ukuran';
import { KELUARGA } from './hurufTempelan';
import './tempelan.css';

const lb = (n: number) => `calc(var(--lb) * ${n})`;
export const warnaCss = (w?: string) => (w === 'ink' || w === 'accent' ? `var(--${w})` : w);
const ATAS = { atas: '0%', tengah: '50%', bawah: '100%' };

function Satu({ item: t }: { item: Item }) {
  // Titiknya tanpa ukuran, jadi putaran dan ukuran selalu berpusat di tengah gambar
  const titik: CSSProperties = { left: lb(t.x), top: `calc(${ATAS[t.jangkar]} + var(--lb) * ${t.y})`, rotate: t.putar ? `${t.putar}deg` : undefined };
  const isi: CSSProperties = { width: lb(t.lebar), transform: `translate(-50%, -50%)${t.balik ? ' scaleX(-1)' : ''}` };
  const warna = warnaCss(t.warna);
  if (t.jenis === 'teks') {
    return (
      <span className='u-titik' style={titik}>
        <span className='u-isi u-teks' data-tempel={t.id} style={{ ...isi, transform: 'translate(-50%, -50%)', color: warna, fontFamily: KELUARGA[t.huruf || 'tema'], fontSize: lb(t.ukuran || 6) }}>{t.isi}</span>
      </span>
    );
  }
  const [w, h] = t.jenis === 'aset' ? UKURAN[t.isi as keyof typeof UKURAN] : [100, Math.round((t.rasio || 1) * 100)];
  const src = t.jenis === 'aset' ? `/images/aset/${t.isi}.webp` : t.isi;
  const mask = `url("${src}") 50% 50% / 100% 100% no-repeat`;
  return (
    <span className='u-titik' style={titik}>
      <span className='u-isi' data-tempel={t.id} style={{ ...isi, aspectRatio: `${w} / ${h}` }}>
        {warna
          ? <i style={{ background: warna, mask, WebkitMask: mask }} />
          : <img src={src} width={w} height={h} alt='' loading='lazy' decoding='async' draggable={false} />}
      </span>
    </span>
  );
}

/** Hiasan yang ditempel pengguna di satu bagian: satu lapis di belakang isi, satu di depannya */
export default function Tempelan({ susunan, bagian }: { susunan: Susunan; bagian: string }) {
  const milik = susunan.tempelan.filter((t) => t.bagian === bagian);
  if (!milik.length) return null;
  return ([true, false] as const).map((belakang) => {
    const isi = milik.filter((t) => !!t.belakang === belakang);
    return isi.length > 0 && (
      <aside key={String(belakang)} className={`u-lapis ${belakang ? 'u-belakang' : 'u-depan'}`}>
        {isi.map((t) => <Satu key={t.id} item={t} />)}
      </aside>
    );
  });
}

/** Elemen tema yang digeser pengguna. Isinya sudah disaring `bacaSusunan`, jadi aman ditulis sebagai CSS. */
export function Geseran({ susunan, tema }: { susunan: Susunan; tema: string }) {
  const css = susunan.geseran.filter((g) => g.tema === tema).map((g) => {
    const di = `.tema [data-susun="${g.bagian}"] [data-geser="${g.el}"]`;
    if (g.sembunyi) return `${di}{display:none!important}`;
    const warna = warnaCss(g.warna);
    return `${di}{${[
      (g.x || g.y) && `translate:${lb(g.x || 0)} ${lb(g.y || 0)}`,
      g.skala && `scale:${g.skala}`,
      g.putar && `rotate:${g.putar}deg`,
      'position:relative;z-index:2',
    ].filter(Boolean).join(';')}}${warna ? `${di},${di} *{color:${warna}!important;-webkit-text-fill-color:${warna}!important}` : ''}`;
  }).join('\n');
  return css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null;
}
