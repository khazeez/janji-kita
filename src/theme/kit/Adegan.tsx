// Panggung hiasan. Semua angka persen dari lebar panggung, jadi susunannya sama persis di layar mana pun,
// dan karena panggung punya tempat sendiri di alur halaman, gambarnya tidak pernah menimpa tulisan.
import type { CSSProperties, ReactNode } from 'react';
import { UKURAN } from './ukuran';

export type NamaAset = keyof typeof UKURAN;

interface Gambar {
  n: NamaAset;
  /** Lebar */
  w: number;
  /** Jarak dari bawah panggung; `atas` mengukurnya dari atas */
  y?: number;
  atas?: boolean;
  /** Cerminkan kiri-kanan atau atas-bawah */
  balik?: boolean;
  jungkir?: boolean;
  /** Derajat; pasangan kanan otomatis berlawanan */
  putar?: number;
  /** Jadikan siluet sewarna */
  warna?: string;
  gerak?: 'ayun' | 'apung' | 'putar';
  /** Detik mulai gerak, supaya tidak serempak */
  d?: number;
}

/** Satu gambar tanpa posisi, untuk dipakai di dalam baris atau Taburan */
export function Aset({ n, warna, className }: { n: NamaAset; warna?: string; className?: string }) {
  const [width, height] = UKURAN[n];
  const src = `/images/aset/${n}.webp`;
  if (!warna) return <img className={className} src={src} width={width} height={height} alt='' loading='lazy' decoding='async' />;
  const mask = `url(${src}) 50% 50% / 100% 100% no-repeat`;
  return <span className={`a-siluet ${className || ''}`} style={{ aspectRatio: `${width} / ${height}`, background: warna, mask, WebkitMask: mask }} />;
}

function Letak({ sisi, x = 0, y = 0, w, atas, balik, jungkir, putar = 0, gerak, d = 0, n, warna }: Gambar & { sisi: 'kiri' | 'kanan' | 'tengah'; x?: number }) {
  const kanan = sisi === 'kanan';
  const style: CSSProperties = {
    width: `${w}%`,
    ...(sisi === 'tengah' ? { left: `${50 - w / 2 + x}%` } : { [kanan ? 'right' : 'left']: `${x}%` }),
    // Persen pada margin dihitung dari lebar panggung, tidak seperti top dan bottom
    ...(atas ? { top: 0, marginTop: `${y}%` } : { bottom: 0, marginBottom: `${y}%` }),
    transform: `scale(${!!balik !== kanan ? -1 : 1}, ${jungkir ? -1 : 1}) rotate(${putar}deg)`,
  };
  return (
    <span className='a-letak' style={style}>
      <span className={gerak ? `g-${gerak}` : undefined} style={gerak ? { '--d': `${kanan ? d - 1.4 : d}s` } as CSSProperties : undefined}><Aset n={n} warna={warna} /></span>
    </span>
  );
}

/** Sepasang gambar yang saling bercermin; `x` jarak dari tepi */
export const Pasang = (p: Gambar & { x?: number }) => <><Letak {...p} sisi='kiri' /><Letak {...p} sisi='kanan' /></>;

/** Satu gambar di sumbu tengah; `x` geseran dari tengah */
export const Tengah = (p: Gambar & { x?: number }) => <Letak {...p} sisi='tengah' />;

/** Untaian bunga: `lengkung` juluran, tiap juluran `isi` kuntum, simpulnya sedikit lebih besar */
export function Untaian({ bunga, w, lengkung = 3, isi = 5, dalam = 9 }: { bunga: NamaAset[]; w: number; lengkung?: number; isi?: number; dalam?: number }) {
  return Array.from({ length: lengkung * isi + 1 }, (_, i) => {
    const t = (i % isi) / isi;
    const besar = i % isi ? w : w * 1.35;
    return <Tengah key={i} n={bunga[(i % isi) % bunga.length]} w={besar} x={(i / (lengkung * isi)) * 100 - 50} y={4 * dalam * t * (1 - t) - besar * .3} putar={i * 47} atas />;
  });
}

/** `t` tinggi panggung */
export default function Adegan({ t, className = '', children }: { t: number; className?: string; children: ReactNode }) {
  return <aside className={`a-adegan ${className}`} style={{ aspectRatio: `100 / ${t}` }} aria-hidden='true'>{children}</aside>;
}
