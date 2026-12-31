// Menulis pengaturan pengguna sebagai CSS. Semua isinya sudah disaring `bacaSusunan`, jadi aman.
import { LATAR, alamatLatar } from '@/lib/latar';
import type { Geseran, Latar, Rata, Susunan } from '@/lib/susunan';
import { KELUARGA } from './hurufTempelan';

const lb = (n: number) => `calc(var(--lb) * ${n})`;
export const warnaCss = (w?: string) => (w === 'ink' || w === 'accent' ? `var(--${w})` : w);

/** Tulisan gelap atau terang, mana yang terbaca di atas warna ini */
export function kontras(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const n = parseInt(hex.slice(i, i + 2), 16) / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? '#1a1a1a' : '#ffffff';
}
const pekat = (hex: string, a: number) => `${hex}${Math.round(a * 255).toString(16).padStart(2, '0')}`;
const hexSaja = (w?: string) => (w?.startsWith('#') ? w : undefined);
const RATA: Record<Rata, [string, string]> = { kiri: ['left', '0 auto'], tengah: ['center', 'auto'], kanan: ['right', 'auto 0'] };

function latarCss(l: Latar) {
  const warna = hexSaja(l.warna);
  if (!l.gambar) return warna && (l.warna2 ? `linear-gradient(${warna}, ${warnaCss(l.warna2)})` : warna);
  const dasar = warna || '#ffffff';
  const ubin = LATAR[l.gambar]?.ubin;
  const tutup = l.tutup || 0;
  const lapis = tutup ? `linear-gradient(${pekat(dasar, tutup)}, ${pekat(hexSaja(l.warna2) || dasar, tutup)}), ` : '';
  return `${lapis}url("${alamatLatar(l.gambar)}") 50% ${ubin ? `0 / ${ubin}px` : '50% / cover no-repeat'}, ${dasar}`;
}

/** Kotak di dalam bagian: kartu acara, cerita, dan sejenisnya */
const KARTU = ':is(.s-event, .s-story li, .s-kalender, .k-gift, .k-count > div, .s-person)';
const BUKAN = ':not(.k-button, .k-button *, .s-inisial, [data-acara], [data-tempel], [data-tempel] *, svg, svg *)';

function satuLatar(di: string, l: Latar, tema: boolean) {
  const css: string[] = [];
  const latar = latarCss(l);
  if (latar) {
    css.push(`${di},${di} [data-latar]${tema ? ',.tema .tema-page,.tema .tema-main>[data-latar]' : ''}{background:${latar}!important}`);
    css.push(`${di} [data-latar=isi]>*${tema ? ',.tema .tema-main>[data-latar=isi]>*' : ''}{display:none!important}`);
    css.push(`${di} [data-latar=hilang]{display:none!important}`);
    // Campuran warna bawaan (Monokrom) mengubah warna pilihan sendiri
    css.push(`${di} :is(.mo-mix,.mo-raksasa,.s-hero-text){mix-blend-mode:normal!important}`);
    if (l.gambar) css.push(`${di}::before,${di}.tema-cover::after{display:none!important}`);
  }
  const dasar = hexSaja(l.kartu) || hexSaja(l.warna);
  // Latarnya diganti tanpa memilih warna tulisan: dipilihkan yang terbaca
  const tulisan = warnaCss(l.tulisan) || (latar && dasar ? kontras(dasar) : undefined);
  const judul = warnaCss(l.judul) || (latar && hexSaja(l.warna) ? warnaCss(l.tulisan) || kontras(l.warna!) : undefined);
  if (tulisan) {
    if (tema) css.push(`.tema .k-made,.tema .k-made *{color:${tulisan}!important}`);
    css.push(`${di}{--ink:${tulisan};--line:color-mix(in srgb,${tulisan} 40%,transparent);color:${tulisan}!important}`);
    css.push(`${di} :is(p,li,dt,dd,b,i,a,span,strong,em,h3,blockquote,figcaption)${BUKAN}{color:${tulisan}!important;-webkit-text-fill-color:${tulisan}!important}`);
  }
  if (judul) css.push(`${di} :is(h1,h2,h1 *,.s-nama)${BUKAN}{color:${judul}!important;-webkit-text-fill-color:${judul}!important${latar ? ';-webkit-text-stroke:0!important' : ''}}`);
  if (latar) css.push(`${di} :is(h2,h3,p,li,h1)${BUKAN}{background:none!important;text-shadow:none!important}`);
  if (l.kartu || latar) css.push(`${di} ${KARTU}{background:${warnaCss(l.kartu) || 'none'}!important}`);
  if (l.tombol) {
    const isi = l.tombol.startsWith('#') ? kontras(l.tombol) : 'var(--on-accent)';
    css.push(`${di}{--accent:${warnaCss(l.tombol)};--on-accent:${isi}}${di} .k-button{background:${warnaCss(l.tombol)}!important;color:${isi}!important}`);
  }
  if (l.hurufjudul) css.push(`${di} :is(h1,h2,h3,.s-nama){font-family:${KELUARGA[l.hurufjudul]}!important;text-transform:none!important}`);
  if (l.hurufisi) css.push(`${di} :is(p,li,dt,dd,a,button,blockquote,figcaption):not(.s-nama){font-family:${KELUARGA[l.hurufisi]}!important}`);
  if (l.rata) css.push(`${di},${di} :is(h2,h3,p,li,.s-event,.s-person){text-align:${RATA[l.rata][0]}!important}`);
  if (l.jarak !== undefined) css.push(`${di}{padding-top:${lb(l.jarak)}!important;padding-bottom:calc(${lb(l.jarak)} + var(--lekuk,0px))!important}`);
  return css;
}

/** Blok yang memuat elemen lain ditulis lebih dulu, supaya elemen di dalamnya bisa berbeda sendiri */
const blok = (el: string) => /^(orang\d+|acara-[\w-]{36}|cerita|momen\d+|hadiah\d*|galeri|hitung|kutipan)$/.test(el);

function satuGeseran(g: Geseran) {
  const di = `.tema.tema.tema.tema.tema :is([data-susun="${g.bagian}"] [data-geser="${g.el}"], [data-geser="${g.el}"][data-di="${g.bagian}"])`;
  if (g.sembunyi) return `${di}{display:none!important}`;
  const hias = g.el.startsWith('h-');
  const foto = /^foto/.test(g.el);
  const [warna, latar] = [warnaCss(g.warna), warnaCss(g.latar)];
  const skala = g.skala ?? 1;
  const gerak = g.x || g.y || g.skala || g.putar;
  const [rata, tepi] = g.rata ? RATA[g.rata] : [];
  const isi = [
    (g.x || g.y) && `translate:${lb(g.x || 0)} ${lb(g.y || 0)}`,
    (g.skala || g.balik) && `scale:${g.balik ? -skala : skala} ${skala}`,
    g.putar && `rotate:${g.putar}deg`,
    g.pudar !== undefined && `opacity:${g.pudar}!important`,
    // Yang dipindah selalu di atas tetangganya, kecuali diminta sebaliknya. Letak hiasan tema tetap diatur temanya.
    g.lapis ? `z-index:${g.lapis === 'depan' ? 8 : -1}!important` : gerak && !hias && 'z-index:2',
    g.lebar !== undefined && `width:${lb(g.lebar)}!important;max-width:none!important;margin-inline:auto`,
    rata && `text-align:${rata}!important;margin-inline:${tepi}!important`,
    g.huruf && `font-family:${KELUARGA[g.huruf]}!important;text-transform:none!important`,
    g.tebal && `font-weight:${g.tebal === 'ya' ? 700 : 400}!important`,
    g.miring && `font-style:${g.miring === 'ya' ? 'italic' : 'normal'}!important`,
    latar && `background:${latar}!important`,
    latar && !hias && !foto && !/tombol/.test(g.el) && 'padding:.4em .8em;border-radius:min(var(--radius),16px)',
    g.lengkung !== undefined && `border-radius:${g.lengkung}%!important`,
  ].filter(Boolean).join(';');
  const css = [`${di}{${isi}}`];
  if (!hias && (gerak || g.lapis)) css.push(`@layer base{${di}{position:relative}}`);
  if (warna) css.push(`${di}[data-geser],${di}[data-geser] *${BUKAN}{color:${warna}!important;-webkit-text-fill-color:${warna}!important}`);
  if (g.huruf || g.tebal || g.miring) css.push(`${di} *{font-family:inherit!important;font-weight:inherit!important;font-style:inherit!important}`);
  if (g.lengkung !== undefined) css.push(`${di}>:is(img,.s-inisial){border-radius:${g.lengkung}%!important;clip-path:none!important;mask:none!important;-webkit-mask:none!important}${di}{clip-path:none!important}`);
  // Panggung hiasan boleh dilewati ke atas dan ke bawah, dan HP lama tidak memotong bagian yang isinya dipindah
  if (gerak) {
    css.push(`.tema [data-susun="${g.bagian}"]{content-visibility:visible!important}`);
    if (hias) css.push(`.tema .a-adegan:has(>[data-geser="${g.el}"]){overflow:visible}`);
  }
  return css.join('');
}

export function gayaSusun({ latar, geseran }: Susunan, tema: string) {
  const milik = latar.filter((l) => l.tema === tema);
  const semua = milik.find((l) => l.bagian === 'semua');
  const css: string[] = [];
  if (semua) css.push(...satuLatar('.tema .tema-main section[data-susun]', semua, true));
  for (const l of milik) {
    if (l === semua) continue;
    // Halaman pembuka punya suasana sendiri, jadi tidak ikut pengaturan untuk semua bagian
    css.push(...satuLatar(`.tema.tema [data-susun="${l.bagian}"][data-susun]`, l.bagian === 'cover' ? l : { ...semua, ...l }, false));
  }
  const g = geseran.filter((x) => x.tema === tema);
  css.push(...[...g.filter((x) => blok(x.el)), ...g.filter((x) => !blok(x.el))].map(satuGeseran));
  return css.join('\n');
}
