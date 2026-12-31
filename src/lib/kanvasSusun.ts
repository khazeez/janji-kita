// Menghitung letak di kanvas editor. Halaman undangan di kanvas selalu 360px, lalu diperbesar atau diperkecil.
import type { Geseran, Susunan, Tempelan } from './susunan';

export type Pilihan = { jenis: 'tempel'; id: string } | { jenis: 'geser'; bagian: string; el: string };
export const LB = 3.6;
export const samaPilihan = (a?: Pilihan, b?: Pilihan) => JSON.stringify(a) === JSON.stringify(b);

export const layarKanvas = () => document.querySelector<HTMLElement>('.kanvas [data-layar]');
export const skalaLayar = (layar: HTMLElement) => layar.getBoundingClientRect().width / layar.offsetWidth || 1;
export const cariEl = (layar: Element, p: Pilihan) => layar.querySelector<HTMLElement>(
  p.jenis === 'tempel' ? `[data-tempel="${p.id}"]` : `[data-susun="${p.bagian}"] [data-geser="${p.el}"]`
);

function pilihanDari(el: Element): Pilihan | undefined {
  if (!(el instanceof HTMLElement)) return;
  if (el.dataset.tempel) return { jenis: 'tempel', id: el.dataset.tempel };
  const bagian = el.closest<HTMLElement>('[data-susun]')?.dataset.susun;
  if (el.dataset.geser && bagian) return { jenis: 'geser', bagian, el: el.dataset.geser };
}

/** Semua yang bisa dipilih di satu titik, dari yang paling atas */
export function pilihanDi(layar: Element, x: number, y: number): Pilihan[] {
  const hasil: Pilihan[] = [];
  for (const el of document.elementsFromPoint(x, y)) {
    if (!layar.contains(el)) continue;
    const p = pilihanDari(el) || (el.closest('[data-tempel]') ? pilihanDari(el.closest('[data-tempel]')!) : undefined);
    if (p && !hasil.some((h) => samaPilihan(h, p))) hasil.push(p);
  }
  return hasil;
}

/** Blok yang memuat elemen ini, misalnya foto → kartu mempelai */
export function indukDari(layar: Element, p: Pilihan) {
  const induk = p.jenis === 'geser' && cariEl(layar, p)?.parentElement?.closest('[data-geser]');
  return induk ? pilihanDari(induk) : undefined;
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
export function dasarGeser(layar: Element, susunan: Susunan, tema: string, p: Extract<Pilihan, { jenis: 'geser' }>) {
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

export function ubahGeseran(s: Susunan, tema: string, p: Extract<Pilihan, { jenis: 'geser' }>, isi: Partial<Geseran> | null): Susunan {
  const cocok = (g: Geseran) => g.tema === tema && g.bagian === p.bagian && g.el === p.el;
  const lama = s.geseran.find(cocok);
  const lain = s.geseran.filter((g) => !cocok(g));
  return { ...s, geseran: isi ? [...lain, { ...lama, tema, bagian: p.bagian, el: p.el, ...isi }] : lain };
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
