// Panggung hiasan. Semua angka persen dari lebar panggung, jadi susunannya sama persis di layar mana pun,
// dan karena panggung punya tempat sendiri di alur halaman, gambarnya tidak pernah menimpa tulisan.
import type { CSSProperties, ReactNode } from 'react';
import { Hias, useEl } from './Elemen';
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
  /** Bagian dari rangkaian, jadi tidak dipilih satu-satu di editor */
  polos?: boolean;
  /** Detik mulai gerak, supaya tidak serempak */
  d?: number;
}

/** Kunci yang tetap sama selama letak bawaannya tidak diubah */
const kunci = (...s: (string | number)[]) => `h-${s.map((n) => (typeof n === 'number' ? Math.round(n) : n)).join('_')}`;

/** Satu gambar tanpa posisi, untuk dipakai di dalam baris atau Taburan */
export function Aset({ n, warna, className }: { n: NamaAset; warna?: string; className?: string }) {
  const [width, height] = UKURAN[n];
  const src = `/images/aset/${n}.webp`;
  if (!warna) return <img className={className} src={src} width={width} height={height} alt='' loading='lazy' decoding='async' />;
  const mask = `url(${src}) 50% 50% / 100% 100% no-repeat`;
  return <span className={`a-siluet ${className || ''}`} style={{ aspectRatio: `${width} / ${height}`, background: warna, mask, WebkitMask: mask }} />;
}

function Letak({ sisi, x = 0, y = 0, w, atas, balik, jungkir, putar = 0, gerak, d = 0, n, warna, polos }: Gambar & { sisi: 'kiri' | 'kanan' | 'tengah'; x?: number }) {
  const tanda = useEl(kunci(n, sisi, w, x));
  const kanan = sisi === 'kanan';
  const style: CSSProperties & { '--arah': number } = {
    width: `${w}%`,
    ...(sisi === 'tengah' ? { left: `${50 - w / 2 + x}%` } : { [kanan ? 'right' : 'left']: `${x}%` }),
    // Persen pada margin dihitung dari lebar panggung, tidak seperti top dan bottom
    ...(atas ? { top: 0, marginTop: `${y}%` } : { bottom: 0, marginBottom: `${y}%` }),
    transform: `scale(${!!balik !== kanan ? -1 : 1}, ${jungkir ? -1 : 1}) rotate(${putar}deg)`,
    // Dari arah mana gambarnya masuk, dilihat dari dalam gambar yang mungkin terbalik
    '--arah': !!atas === !!jungkir ? 1 : -1,
  };
  return (
    <span className='a-letak' {...(!polos && tanda)} style={style}>
      <span className={gerak ? `g-${gerak}` : undefined} style={gerak ? { '--d': `${kanan ? d - 1.4 : d}s` } as CSSProperties : undefined}><Aset n={n} warna={warna} /></span>
    </span>
  );
}

/** Sepasang gambar yang saling bercermin; `x` jarak dari tepi */
export const Pasang = (p: Gambar & { x?: number }) => <><Letak {...p} sisi='kiri' /><Letak {...p} sisi='kanan' /></>;

/** Satu gambar di sumbu tengah; `x` geseran dari tengah */
export const Tengah = (p: Gambar & { x?: number }) => <Letak {...p} sisi='tengah' />;

/**
 * Menempel di tepi layar, tepat di sambungan dua bagian. Gambarnya dibuat untuk sisi kanan; di kiri otomatis bercermin.
 * `y` berapa persen gambarnya naik ke bagian sebelumnya, `x` seberapa jauh keluar dari tepi (persen lebar halaman).
 */
export function Sudut({ n, w = 22, sisi = 'kanan', x = 3, y = 65, balik, putar = 0, warna, gerak, d = 0 }: Omit<Gambar, 'w' | 'atas' | 'jungkir'> & { w?: number; sisi?: 'kiri' | 'kanan'; x?: number }) {
  const tanda = useEl(kunci(n, sisi, w));
  const cermin = (sisi === 'kiri') !== !!balik;
  return (
    <div className='a-sudut' data-sisi={sisi} aria-hidden='true'>
      <span className='a-letak' {...tanda} style={{ width: `${w}%`, [sisi === 'kiri' ? 'left' : 'right']: `${-x}%`, transform: `translateY(-${y}%) scaleX(${cermin ? -1 : 1}) rotate(${putar}deg)` }}>
        <span className={gerak ? `g-${gerak}` : undefined} style={gerak ? { '--d': `${d}s` } as CSSProperties : undefined}><Aset n={n} warna={warna} /></span>
      </span>
    </div>
  );
}

/** Buket di pojok bagian. Gambarnya dibuat untuk pojok kanan atas; pojok lain otomatis bercermin. */
export function Pojok({ n, w, di }: { n: NamaAset; w: number; di: 'kanan-atas' | 'kiri-atas' | 'kanan-bawah' | 'kiri-bawah' }) {
  const [sisi, tegak] = di.split('-');
  const tanda = useEl(kunci(n, di));
  return (
    <span className='a-letak a-pojok' aria-hidden='true' {...tanda} style={{ width: `${w}%`, [sisi === 'kiri' ? 'left' : 'right']: 0, [tegak === 'atas' ? 'top' : 'bottom']: 0, transform: `scale(${sisi === 'kiri' ? -1 : 1}, ${tegak === 'atas' ? 1 : -1})` }}>
      <Aset n={n} />
    </span>
  );
}

/** Buket yang tersemat di bingkai foto; letaknya diatur `.a-semat` di isi.css */
export function Semat({ n }: { n: NamaAset }) {
  const [width, height] = UKURAN[n];
  return <Hias as='i' el={`semat_${n}`} className='a-semat' style={{ aspectRatio: `${width} / ${height}`, backgroundImage: `url(/images/aset/${n}.webp)` }} />;
}

/** Untaian bunga: `lengkung` juluran, tiap juluran `isi` kuntum, simpulnya sedikit lebih besar */
export function Untaian({ bunga, w, lengkung = 3, isi = 5, dalam = 9 }: { bunga: NamaAset[]; w: number; lengkung?: number; isi?: number; dalam?: number }) {
  return Array.from({ length: lengkung * isi + 1 }, (_, i) => {
    const t = (i % isi) / isi;
    const besar = i % isi ? w : w * 1.35;
    return <Tengah key={i} n={bunga[(i % isi) % bunga.length]} w={besar} x={(i / (lengkung * isi)) * 100 - 50} y={4 * dalam * t * (1 - t) - besar * .3} putar={i * 47} atas polos />;
  });
}

/** `t` tinggi panggung */
export default function Adegan({ t, className = '', children }: { t: number; className?: string; children: ReactNode }) {
  return <aside className={`a-adegan ${className}`} {...useEl(kunci('panggung', t))} style={{ aspectRatio: `100 / ${t}` }} aria-hidden='true'>{children}</aside>;
}
