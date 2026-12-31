// Menghitung letak di kanvas editor. Halaman undangan di kanvas selalu 360px, lalu diperbesar atau diperkecil.
import type { Geseran, Latar, Susunan, Tempelan } from './susunan';

export type Pilihan = { jenis: 'tempel'; id: string } | { jenis: 'geser'; bagian: string; el: string } | { jenis: 'bagian'; bagian: string };
export type PilihanGeser = Extract<Pilihan, { jenis: 'geser' }>;
export const LB = 3.6;
export const samaPilihan = (a?: Pilihan, b?: Pilihan) => JSON.stringify(a) === JSON.stringify(b);

export const layarKanvas = () => document.querySelector<HTMLElement>('.kanvas [data-layar]');
export const skalaLayar = (layar: HTMLElement) => layar.getBoundingClientRect().width / layar.offsetWidth || 1;
export const cariEl = (layar: Element, p: Pilihan) => layar.querySelector<HTMLElement>(
  p.jenis === 'tempel' ? `[data-tempel="${p.id}"]` : p.jenis === 'bagian' ? `[data-susun="${p.bagian}"]`
    : `[data-susun="${p.bagian}"] [data-geser="${p.el}"], [data-geser="${p.el}"][data-di="${p.bagian}"]`
);
/** Hiasan bawaan tema; kuncinya selalu diawali `h-` */
export const hiasanTema = (p: Pilihan) => p.jenis === 'geser' && p.el.startsWith('h-');

function pilihanDari(el: Element): Pilihan | undefined {
  if (!(el instanceof HTMLElement || el instanceof SVGElement)) return;
  if (el.dataset.tempel) return { jenis: 'tempel', id: el.dataset.tempel };
  const bagian = el.dataset.di || el.closest<HTMLElement>('[data-susun]')?.dataset.susun;
  if (el.dataset.geser && bagian) return { jenis: 'geser', bagian, el: el.dataset.geser };
}

/** Hiasan yang menutupi hampir seluruh layar, misalnya kelopak berjatuhan atau langit */
function selayar(layar: Element, p: Pilihan) {
  const r = cariEl(layar, p)?.getBoundingClientRect();
  const l = layar.getBoundingClientRect();
  return !!r && r.width > l.width * 0.8 && r.height > l.height * 0.5;
}

/** Semua yang bisa dipilih di satu titik: hiasan sendiri, isi undangan, hiasan tema, bagiannya, lalu hiasan selayar */
export function pilihanDi(layar: Element, x: number, y: number): Pilihan[] {
  const hasil: Pilihan[] = [];
  for (const el of document.elementsFromPoint(x, y)) {
    if (!layar.contains(el)) continue;
    const p = pilihanDari(el) || (el.closest('[data-tempel]') ? pilihanDari(el.closest('[data-tempel]')!) : undefined);
    if (p && !hasil.some((h) => samaPilihan(h, p))) hasil.push(p);
  }
  const tempat = document.elementsFromPoint(x, y).filter((el) => layar.contains(el)).map((el) => el.closest<HTMLElement>('[data-susun]')).find(Boolean)?.dataset.susun;
  const hias = hasil.filter(hiasanTema);
  const lebar = hias.filter((p) => selayar(layar, p));
  return [
    ...hasil.filter((p) => !hiasanTema(p)), ...hias.filter((p) => !lebar.includes(p)),
    ...(tempat ? [{ jenis: 'bagian' as const, bagian: tempat }] : []), ...lebar,
  ];
}

/** Blok yang memuat elemen ini, misalnya foto → kartu mempelai */
export function indukDari(layar: Element, p: Pilihan) {
  const induk = p.jenis === 'geser' && cariEl(layar, p)?.parentElement?.closest('[data-geser]');
  return induk ? pilihanDari(induk) : undefined;
}

/** Semua elemen tema di satu bagian, termasuk yang sedang disembunyikan */
export function elemenDi(layar: Element, bagian: string) {
  const kunci = [...layar.querySelectorAll<HTMLElement>(`[data-susun="${bagian}"] [data-geser], [data-geser][data-di="${bagian}"]`)].map((el) => el.dataset.geser!);
  return [...new Set(kunci)];
}

/** Letak untuk sebuah titik di layar: bagian mana, dan berapa jauh dari jangkar terdekatnya */
export function letakDi(layar: HTMLElement, x: number, y: number): Pick<Tempelan, 'bagian' | 'x' | 'y' | 'jangkar'> | null {
  const skala = skalaLayar(layar) * LB;
  let pilih: { el: HTMLElement; box: DOMRect; jauh: number } | undefined;
  for (const el of layar.querySelectorAll<HTMLElement>('[data-susun]')) {
    const box = el.getBoundingClientRect();
    const jauh = Math.max(box.top - y, 0, y - box.bottom);
    if (box.height && (!pilih || jauh < pilih.jauh)) pilih = { el, box, jauh };
  }
  if (!pilih) return null;
  const { box, el } = pilih;
  const nisbi = (y - box.top) / box.height;
  const jangkar = nisbi < 0.34 ? 'atas' : nisbi > 0.66 ? 'bawah' : 'tengah';
  const garis = { atas: box.top, tengah: box.top + box.height / 2, bawah: box.bottom }[jangkar];
  return { bagian: el.dataset.susun!, x: (x - box.left) / skala, y: (y - garis) / skala, jangkar };
}

const px = (v: string) => (v || '').split(' ').map((n) => parseFloat(n) || 0);
/** Letak elemen tema saat ini, termasuk kalau temanya sendiri sudah memiringkan atau menggesernya */
export function dasarGeser(layar: Element, susunan: Susunan, tema: string, p: PilihanGeser) {
  const ada = susunan.geseran.find((g) => g.tema === tema && g.bagian === p.bagian && g.el === p.el);
  const el = cariEl(layar, p);
  const gaya = el && getComputedStyle(el);
  const [x, y = 0] = gaya && gaya.translate !== 'none' ? px(gaya.translate) : [0, 0];
  return {
    x: ada?.x ?? x / LB, y: ada?.y ?? y / LB,
    skala: ada?.skala ?? (gaya && gaya.scale !== 'none' ? px(gaya.scale)[0] || 1 : 1),
    putar: ada?.putar ?? (gaya && gaya.rotate !== 'none' ? px(gaya.rotate)[0] : 0),
  };
}

export function ubahGeseran(s: Susunan, tema: string, p: PilihanGeser, isi: Partial<Geseran> | null): Susunan {
  const cocok = (g: Geseran) => g.tema === tema && g.bagian === p.bagian && g.el === p.el;
  const lama = s.geseran.find(cocok);
  const lain = s.geseran.filter((g) => !cocok(g));
  return { ...s, geseran: isi ? [...lain, { ...lama, tema, bagian: p.bagian, el: p.el, ...isi }] : lain };
}
export const latarDi = (s: Susunan, tema: string, bagian: string) => s.latar.find((l) => l.tema === tema && l.bagian === bagian);
export function ubahLatar(s: Susunan, tema: string, bagian: string, isi: Partial<Latar> | null): Susunan {
  const lama = latarDi(s, tema, bagian);
  const lain = s.latar.filter((l) => l !== lama);
  return { ...s, latar: isi ? [...lain, { ...lama, tema, bagian, ...isi }] : lain };
}
export function ubahTulisan(s: Susunan, bagian: string, el: string, isi: string | null): Susunan {
  const lain = s.tulisan.filter((t) => t.bagian !== bagian || t.el !== el);
  return { ...s, tulisan: isi === null ? lain : [...lain, { bagian, el, isi: isi || ' ' }] };
}
export const ubahTempelan = (s: Susunan, id: string, isi: Partial<Tempelan>): Susunan =>
  ({ ...s, tempelan: s.tempelan.map((t) => (t.id === id ? { ...t, ...isi } : t)) });

/** Apakah kotak ini menutupi tulisan lain di layar */
export function menutupiTulisan(layar: Element, el: Element) {
  const a = el.getBoundingClientRect();
  const susut = 3;
  const jalan = document.createTreeWalker(layar, NodeFilter.SHOW_TEXT);
  while (jalan.nextNode()) {
    const node = jalan.currentNode as Text;
    const induk = node.parentElement!;
    if (!node.data.trim() || el.contains(node) || !induk.closest('[data-geser], [data-tempel]') || !induk.offsetParent) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const b of range.getClientRects()) {
      if (b.width > 2 && a.left + susut < b.right && a.right - susut > b.left && a.top + susut < b.bottom && a.bottom - susut > b.top) return true;
    }
  }
  return false;
}
