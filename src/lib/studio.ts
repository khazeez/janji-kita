// Hitungan editor kanvas, tanpa DOM. Satuannya persen lebar halaman; y dihitung dari atas bagiannya.
import type { BagianKanvas, Dokumen, Elemen } from './dokumen';

export interface Kotak { x: number; y: number; l: number; t: number }
type Ubahan = Partial<Elemen>;
const rad = (d: number) => (d * Math.PI) / 180;
export const bulat = (n: number) => Math.round(n * 100) / 100;
export const putaran = (d: number) => bulat(((d + 540) % 360) - 180);

/** Batas luar elemen setelah diputar */
export function batas({ x, y, l, t, putar = 0 }: Kotak & { putar?: number }): Kotak {
  if (!putar) return { x, y, l, t };
  const [c, s] = [Math.abs(Math.cos(rad(putar))), Math.abs(Math.sin(rad(putar)))];
  const [pl, pt] = [l * c + t * s, l * s + t * c];
  return { x: x + (l - pl) / 2, y: y + (t - pt) / 2, l: pl, t: pt };
}
export function gabung(kotak: Kotak[]): Kotak {
  const x = Math.min(...kotak.map((k) => k.x)), y = Math.min(...kotak.map((k) => k.y));
  return { x, y, l: Math.max(...kotak.map((k) => k.x + k.l)) - x, t: Math.max(...kotak.map((k) => k.y + k.t)) - y };
}

/** Memilih satu anggota berarti memilih seluruh kelompoknya */
export function denganGrup(elemen: Elemen[], id: string[]) {
  const grup = new Set(elemen.filter((e) => id.includes(e.id) && e.grup).map((e) => e.grup));
  return elemen.filter((e) => id.includes(e.id) || (e.grup && grup.has(e.grup))).map((e) => e.id);
}

const MIN = 2;
/**
 * Mengubah ukuran dari gagang `sx, sy` (-1, 0, atau 1). Sisi seberangnya diam, juga kalau elemennya miring.
 * `dx, dy`: gerakan penunjuk. `rasio`: bentuknya dipertahankan.
 */
export function ubahUkuran(e: Kotak & { putar?: number }, sx: number, sy: number, dx: number, dy: number, rasio: boolean): Kotak {
  const a = rad(e.putar || 0), [c, s] = [Math.cos(a), Math.sin(a)];
  const [lx, ly] = [dx * c + dy * s, -dx * s + dy * c];
  let l = Math.max(MIN, e.l + sx * lx), t = Math.max(MIN, e.t + sy * ly);
  if (rasio && sx && sy) {
    // Mengikuti arah yang paling jauh ditarik
    const k = Math.max(l / e.l, t / e.t, MIN / Math.min(e.l, e.t));
    [l, t] = [e.l * k, e.t * k];
  }
  const [gx, gy] = [(sx * (l - e.l)) / 2, (sy * (t - e.t)) / 2];
  const [px, py] = [e.x + e.l / 2 + gx * c - gy * s, e.y + e.t / 2 + gx * s + gy * c];
  return { x: px - l / 2, y: py - t / 2, l, t };
}

/** Skala bersama dari titik diam `ox, oy`. Ukuran huruf ikut membesar. */
export function skalakan(e: Elemen, k: number, ox: number, oy: number): Ubahan {
  return {
    x: bulat(ox + (e.x - ox) * k), y: bulat(oy + (e.y - oy) * k), l: bulat(e.l * k), t: bulat(e.t * k),
    ...((e.jenis === 'teks' || e.jenis === 'fungsi') && { ukuran: bulat(e.ukuran * k) }),
  } as Ubahan;
}
/** Diputar mengelilingi satu titik, jadi kelompok tetap utuh */
export function putarkan(e: Kotak & { putar?: number }, derajat: number, ox: number, oy: number) {
  const a = rad(derajat), [cx, cy] = [e.x + e.l / 2 - ox, e.y + e.t / 2 - oy];
  return { x: bulat(ox + cx * Math.cos(a) - cy * Math.sin(a) - e.l / 2), y: bulat(oy + cx * Math.sin(a) + cy * Math.cos(a) - e.t / 2), putar: putaran((e.putar || 0) + derajat) };
}

export interface Tempelan { geser: number; garis?: number }
/** Menempel ke garis terdekat kalau jaraknya kecil. `titik`: tepi dan tengah yang sedang digeser. */
export function tempel(titik: number[], garis: number[], dekat: number): Tempelan {
  let hasil: Tempelan = { geser: 0 }, jarak = dekat;
  for (const p of titik) for (const g of garis) if (Math.abs(g - p) < jarak) { jarak = Math.abs(g - p); hasil = { geser: g - p, garis: g }; }
  return hasil;
}
export const tepi = (mulai: number, panjang: number) => [mulai, mulai + panjang / 2, mulai + panjang];

export type Rataan = 'kiri' | 'tengah' | 'kanan' | 'atas' | 'sedang' | 'bawah';
/** Satu elemen diratakan ke halaman; beberapa elemen ke batas bersamanya */
export function ratakan(kotak: Map<string, Kotak>, ke: Rataan, tinggi: number): Map<string, { x?: number; y?: number }> {
  const acuan = kotak.size > 1 ? gabung([...kotak.values()]) : { x: 0, y: 0, l: 100, t: tinggi };
  return new Map([...kotak].map(([id, k]) => [id, {
    kiri: { x: acuan.x - k.x }, tengah: { x: acuan.x + acuan.l / 2 - k.x - k.l / 2 }, kanan: { x: acuan.x + acuan.l - k.x - k.l },
    atas: { y: acuan.y - k.y }, sedang: { y: acuan.y + acuan.t / 2 - k.y - k.t / 2 }, bawah: { y: acuan.y + acuan.t - k.y - k.t },
  }[ke]]));
}
/** Jarak antar elemen dibuat sama; yang paling ujung tidak bergerak. Hasilnya geseran tiap elemen. */
export function sebar(kotak: Map<string, Kotak>, arah: 'datar' | 'tegak'): Map<string, { x?: number; y?: number }> {
  const [p, u, hasil] = arah === 'datar' ? (['x', 'l', 'x'] as const) : (['y', 't', 'y'] as const);
  const urut = [...kotak].sort(([, a], [, b]) => a[p] - b[p]);
  if (urut.length < 3) return new Map();
  const batasAkhir = urut.at(-1)![1];
  const sela = (batasAkhir[p] + batasAkhir[u] - urut[0][1][p] - urut.reduce((n, [, k]) => n + k[u], 0)) / (urut.length - 1);
  let kini = urut[0][1][p];
  return new Map(urut.map(([id, k]) => {
    const geser = kini - k[p];
    kini += k[u] + sela;
    return [id, { [hasil]: geser }];
  }));
}

export type Lapis = 'depan' | 'maju' | 'mundur' | 'belakang';
/** Urutan daftar = urutan tumpukan; yang terakhir paling depan */
export function pindahLapis(elemen: Elemen[], id: string[], ke: Lapis): Elemen[] {
  const kena = (e: Elemen) => id.includes(e.id);
  if (ke === 'depan') return [...elemen.filter((e) => !kena(e)), ...elemen.filter(kena)];
  if (ke === 'belakang') return [...elemen.filter(kena), ...elemen.filter((e) => !kena(e))];
  const hasil = [...elemen];
  if (ke === 'maju') { for (let i = hasil.length - 2; i >= 0; i--) if (kena(hasil[i]) && !kena(hasil[i + 1])) [hasil[i], hasil[i + 1]] = [hasil[i + 1], hasil[i]]; }
  else for (let i = 1; i < hasil.length; i++) if (kena(hasil[i]) && !kena(hasil[i - 1])) [hasil[i], hasil[i - 1]] = [hasil[i - 1], hasil[i]];
  return hasil;
}

export const ubahBagian = (d: Dokumen, id: string, ubah: (b: BagianKanvas) => BagianKanvas): Dokumen => ({ ...d, bagian: d.bagian.map((b) => (b.id === id ? ubah(b) : b)) });
/** Bagian baru masuk sesudah bagian aktif. Kalau yang aktif masih kosong dan yang baru ada isinya, yang kosong digantikan. */
export function sisipkanBagian(d: Dokumen, idAktif: string, b: BagianKanvas): Dokumen {
  const i = d.bagian.findIndex((x) => x.id === idAktif), lama = d.bagian[i];
  const ganti = !!lama && !lama.kunci && !lama.elemen.length && !lama.latar.gambar && !lama.latar.warna2 && b.elemen.length > 0;
  const baru = ganti && lama.pembuka ? { ...b, pembuka: true, buka: lama.buka } : b;
  return { ...d, bagian: [...d.bagian.slice(0, ganti ? i : i + 1), baru, ...d.bagian.slice(i + 1)] };
}
/** `undefined` menghapus pengaturannya */
export const ubahElemen = (d: Dokumen, id: string[], ubah: (e: Elemen) => Ubahan): Dokumen => ({
  ...d, bagian: d.bagian.map((b) => (b.elemen.some((e) => id.includes(e.id)) ? { ...b, elemen: b.elemen.map((e) => (id.includes(e.id) ? ({ ...e, ...ubah(e) } as Elemen) : e)) } : b)),
});
export const cariBagian = (d: Dokumen, idElemen?: string) => d.bagian.find((b) => b.elemen.some((e) => e.id === idElemen));
/** Elemen pindah ke bagian lain; letaknya di layar tetap. `dy`: selisih atas kedua bagian. */
export function pindahBagian(d: Dokumen, id: string[], ke: string, dy: number): Dokumen {
  const dibawa = d.bagian.flatMap((b) => b.elemen.filter((e) => id.includes(e.id)));
  return { ...d, bagian: d.bagian.map((b) => {
    const sisa = b.elemen.filter((e) => !id.includes(e.id));
    return b.id === ke ? { ...b, elemen: [...sisa, ...dibawa.map((e) => ({ ...e, y: bulat(e.y + dy) }))] } : sisa.length === b.elemen.length ? b : { ...b, elemen: sisa };
  }) };
}

/** Elemen yang belum punya animasi muncul diberi satu, bergantian dari atas ke bawah */
export function munculBergantian(b: BagianKanvas): BagianKanvas {
  const urut = [...b.elemen].sort((x, y) => x.y - y.y).map((e) => e.id);
  return { ...b, elemen: b.elemen.map((e): Elemen => (e.masuk ? e : { ...e, masuk: e.jenis === 'aset' || e.jenis === 'bentuk' ? 'muncul' : 'naik', jeda: ((urut.indexOf(e.id) % 5) * 15) / 100 || undefined })) };
}
