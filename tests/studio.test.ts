import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { daftarAnimasi } from '@/lib/animasi';
import { asetDokumen, bacaDokumen, DOKUMEN_KOSONG, salin, type Elemen } from '@/lib/dokumen';
import { tingkatAset } from '@/lib/asetHiasan';
import { transformKeys } from '@/lib/utils';
import { templat, templatBaru } from '@/lib/templat';
import { bolehPakai, terbuka } from '@/lib/tingkat';
import { batas, denganGrup, pindahBagian, pindahLapis, putarkan, ratakan, sebar, sisipkanBagian, skalakan, tempel, ubahUkuran } from '@/lib/studio';
import { geserTurun, tambahanTinggi } from '@/kanvas/geser';

const kotak = (id: string, x = 0, y = 0, l = 10, t = 10, lain = {}) => ({ id, jenis: 'bentuk', bentuk: 'kotak', x, y, l, t, ...lain }) as Elemen;
const pusat = (k: { x: number; y: number; l: number; t: number }) => [k.x + k.l / 2, k.y + k.t / 2];

describe('menambah bagian', () => {
  const [awal] = DOKUMEN_KOSONG.bagian;
  const isi = { ...awal, id: 'isi', elemen: [kotak('a')] };
  const id = (d: typeof DOKUMEN_KOSONG) => d.bagian.map((b) => b.id);
  it('bagian yang masih kosong digantikan', () => {
    expect(id(sisipkanBagian(DOKUMEN_KOSONG, 'b1', isi))).toEqual(['isi']);
    expect(sisipkanBagian({ versi: 1, bagian: [{ ...awal, pembuka: true }] }, 'b1', isi).bagian[0].pembuka).toBe(true);
  });
  it('bagian yang sudah ada isi atau latarnya tetap ada', () => {
    expect(id(sisipkanBagian({ versi: 1, bagian: [isi] }, 'isi', { ...isi, id: 'dua' }))).toEqual(['isi', 'dua']);
    expect(id(sisipkanBagian({ versi: 1, bagian: [{ ...awal, latar: { warna: '#ffffff', gambar: 'x' } }] }, 'b1', isi))).toEqual(['b1', 'isi']);
  });
  it('bagian yang dikunci tidak digantikan, dan kuncinya tersimpan', () => {
    expect(id(sisipkanBagian({ versi: 1, bagian: [{ ...awal, kunci: true }] }, 'b1', isi))).toEqual(['b1', 'isi']);
    expect(bacaDokumen({ bagian: [{ ...awal, kunci: true }] }).bagian[0].kunci).toBe(true);
  });
  it('menambah bagian kosong tidak menggantikan apa pun', () => expect(id(sisipkanBagian(DOKUMEN_KOSONG, 'b1', { ...awal, id: 'b2' }))).toEqual(['b1', 'b2']));
});

describe('ukuran dan putaran', () => {
  it('sisi seberang gagang tetap diam', () => {
    expect(ubahUkuran(kotak('a', 10, 10, 20, 20), 1, 0, 5, 9, false)).toEqual({ x: 10, y: 10, l: 25, t: 20 });
    expect(ubahUkuran(kotak('a', 10, 10, 20, 20), -1, -1, -5, -2, false)).toEqual({ x: 5, y: 8, l: 25, t: 22 });
  });
  it('sudut menjaga rasio', () => {
    const k = ubahUkuran(kotak('a', 0, 0, 20, 10), 1, 1, 20, 0, true);
    expect([k.l, k.t]).toEqual([40, 20]);
  });
  it('elemen miring: pojok seberangnya tidak bergeser', () => {
    const e = { ...kotak('a', 10, 10, 20, 10), putar: 90 };
    const k = ubahUkuran(e, 1, 0, 0, 10, false); // gagang kanan sekarang menghadap ke bawah
    expect(k.l).toBeCloseTo(30);
    expect(batas({ ...k, putar: 90 }).y).toBeCloseTo(batas(e).y);
  });
  it('tidak pernah terbalik atau hilang', () => expect(ubahUkuran(kotak('a', 0, 0, 20, 20), 1, 1, -500, -500, false).l).toBe(2));
  it('kelompok diputar mengelilingi pusatnya', () => {
    const r = putarkan(kotak('a', 0, 0, 10, 10), 90, 10, 5);
    expect(pusat({ ...r, l: 10, t: 10 })).toEqual([10, 0]);
    expect(r.putar).toBe(90);
  });
  it('skala kelompok ikut membesarkan huruf', () => {
    const teks = { ...kotak('a', 10, 10, 10, 10), jenis: 'teks', ukuran: 4 } as unknown as Elemen;
    expect(skalakan(teks, 2, 0, 0)).toMatchObject({ x: 20, y: 20, l: 20, ukuran: 8 });
  });
});

describe('susunan', () => {
  it('menempel hanya kalau dekat', () => {
    expect(tempel([49.5], [50], 1)).toEqual({ geser: 0.5, garis: 50 });
    expect(tempel([47], [50], 1)).toEqual({ geser: 0 });
  });
  it('satu elemen rata ke halaman, beberapa ke sesamanya', () => {
    expect(ratakan(new Map([['a', { x: 5, y: 0, l: 10, t: 10 }]]), 'tengah', 200).get('a')).toEqual({ x: 40 });
    expect(ratakan(new Map([['a', { x: 5, y: 0, l: 10, t: 10 }], ['b', { x: 30, y: 0, l: 10, t: 10 }]]), 'kiri', 200).get('b')).toEqual({ x: -25 });
  });
  it('jarak disamakan', () => {
    const m = sebar(new Map([['a', { x: 0, y: 0, l: 10, t: 1 }], ['b', { x: 12, y: 0, l: 10, t: 1 }], ['c', { x: 50, y: 0, l: 10, t: 1 }]]), 'datar');
    expect([...m.values()].map((v) => v.x)).toEqual([0, 13, 0]);
  });
  it('lapisan maju dan mundur satu langkah', () => {
    const e = ['a', 'b', 'c'].map((id) => kotak(id));
    const id = (x: Elemen[]) => x.map((i) => i.id).join('');
    expect([id(pindahLapis(e, ['a'], 'maju')), id(pindahLapis(e, ['c'], 'mundur')), id(pindahLapis(e, ['a'], 'depan')), id(pindahLapis(e, ['a', 'b'], 'maju'))]).toEqual(['bac', 'acb', 'bca', 'cab']);
  });
  it('kelompok terpilih bersama, salinannya jadi kelompok baru', () => {
    const e = [kotak('a', 0, 0, 1, 1, { grup: 'g' }), kotak('b', 0, 0, 1, 1, { grup: 'g' }), kotak('c')];
    expect(denganGrup(e, ['a'])).toEqual(['a', 'b']);
    const s = salin(e);
    expect(s[0].grup).toBe(s[1].grup);
    expect(s[0].grup).not.toBe('g');
    expect(s[0].id).not.toBe('a');
  });
  it('pindah bagian menjaga letak di layar', () => {
    const d = { versi: 1 as const, bagian: [{ id: '1', nama: '', tinggi: 100, latar: { warna: '#ffffff' }, elemen: [kotak('a', 0, 110)] }, { id: '2', nama: '', tinggi: 100, latar: { warna: '#ffffff' }, elemen: [] }] };
    const h = pindahBagian(d, ['a'], '2', -100);
    expect(h.bagian[0].elemen).toHaveLength(0);
    expect(h.bagian[1].elemen[0].y).toBe(10);
  });
  it('blok yang bertambah tinggi mendorong elemen di bawahnya, bukan di sampingnya', () => {
    const f = { ...kotak('f', 0, 20, 80, 30), jenis: 'fungsi', fungsi: 'acara' } as unknown as Elemen;
    const [bawah, samping] = [kotak('b', 0, 60), kotak('s', 90, 25)];
    const semua = [f, bawah, samping];
    expect([geserTurun(bawah, semua, { f: 50 }), geserTurun(samping, semua, { f: 50 }), geserTurun(bawah, semua, { f: 10 })]).toEqual([20, 0, 0]);
    expect(tambahanTinggi({ elemen: semua }, { f: 50 })).toBe(20);
  });
});

describe('dokumen', () => {
  it('template tidak berubah setelah dibaca dan disimpan', () => {
    for (const nama of ['Kertas Pagi', 'Taman Sore', 'Kosong']) {
      const t = templat(nama);
      const sekali = bacaDokumen(t);
      expect(sekali.bagian.flatMap((b) => b.elemen)).toHaveLength(t.bagian.flatMap((b) => b.elemen).length);
      expect(bacaDokumen(transformKeys(JSON.parse(JSON.stringify(sekali))))).toEqual(sekali);
    }
  });
  it('desain baru tidak membawa foto orang, dan template Free hanya memakai aset Free', () => {
    for (const nama of ['Kertas Pagi', 'Taman Sore']) {
      expect(JSON.stringify(templatBaru(nama))).not.toContain('/images/');
      expect([...asetDokumen(templat(nama))].map(tingkatAset)).toEqual([...asetDokumen(templat(nama))].map(() => 'bronze'));
    }
  });
  it('isi berbahaya dibuang', () => {
    const d = bacaDokumen({ bagian: [{ id: 'a', tinggi: 1e9, latar: { warna: 'red;}', gambar: 'javascript:alert(1)' }, elemen: [
      { id: 'x', jenis: 'teks', isi: 'a', warna: 'url(x)', huruf: 'hack' }, { id: 'x', jenis: 'teks' }, { id: 'y', jenis: 'gambar', foto: { src: 'https://jahat.id/a.webp' } }, { id: 'z', jenis: 'aset', aset: '../x' }, { id: 'q"', jenis: 'bentuk' }, null,
    ] }] });
    expect(d.bagian[0]).toMatchObject({ tinggi: 1500, latar: { warna: '#fbf8f1' } });
    expect(d.bagian[0].latar.gambar).toBeUndefined();
    expect(d.bagian[0].elemen).toHaveLength(1);
    expect(d.bagian[0].elemen[0]).toMatchObject({ warna: '#33382f', huruf: 'klasik' });
    expect(bacaDokumen(null)).toEqual(DOKUMEN_KOSONG);
  });
  it('hanya satu bagian pembuka', () => {
    const b = (id: string) => ({ id, pembuka: true, elemen: [] });
    expect(bacaDokumen({ bagian: [b('1'), b('2')] }).bagian.map((x) => !!x.pembuka)).toEqual([true, false]);
  });
});

describe('tingkat aset', () => {
  it('kumulatif: tingkat tinggi membuka yang di bawahnya', () => {
    expect([terbuka('bronze', 'bronze'), terbuka('silver', 'bronze'), terbuka('silver', 'gold'), terbuka('platinum', 'gold')]).toEqual([true, false, true, false]);
  });
  it('satu template yang dibeli tidak membuka template lain di tingkat yang sama', () => {
    const hak = { template: ['a'] };
    expect([bolehPakai({ productId: 'a', tier: 'gold' }, hak), bolehPakai({ productId: 'b', tier: 'gold' }, hak), bolehPakai({ productId: 'c', tier: 'bronze' }, hak)]).toEqual([true, false, true]);
  });
});

describe('animasi', () => {
  const dok = (el: object, b: object = {}) => bacaDokumen({ bagian: [{ id: 'a', ...b, elemen: [{ id: 'x', jenis: 'teks', isi: 'a', ...el }] }] });
  it('yang tidak dikenal dibuang, sisanya bertahan setelah disimpan', () => {
    expect(dok({ masuk: 'constructor', gerak: 'x;}', lama: 2 }, { buka: 'toString' }).bagian[0]).not.toHaveProperty('buka');
    expect(dok({ masuk: 'constructor', gerak: 'x;}', lama: 2 }).bagian[0].elemen[0]).not.toHaveProperty('lama');
    const d = dok({ masuk: 'kata', lama: 99, jeda: 0.5, gerak: 'kepak', laju: 2 }, { pembuka: true, buka: 'tirai' });
    expect(d.bagian[0]).toMatchObject({ buka: 'tirai', elemen: [{ masuk: 'kata', lama: 4, jeda: 0.5, gerak: 'kepak', laju: 2 }] });
    expect(bacaDokumen(transformKeys(JSON.parse(JSON.stringify(d))))).toEqual(d);
  });
  it('kata demi kata hanya untuk tulisan', () => {
    expect(dok({ jenis: 'bentuk', masuk: 'kata' }).bagian[0].elemen[0]).not.toHaveProperty('masuk');
  });
  it('ikut diperiksa tingkatnya', () => {
    const t = Object.fromEntries([...asetDokumen(dok({ masuk: 'naik', gerak: 'ayun' }, { buka: 'pintu' }))].map((a) => [a, tingkatAset(a)]));
    expect(t).toEqual({ 'animasi:buka-pintu': 'platinum', 'animasi:masuk-naik': 'bronze', 'animasi:gerak-ayun': 'silver' });
    expect(tingkatAset('animasi:masuk-constructor')).toBe('bronze');
  });
  it('tiap tingkat membuka sesuatu, dan setiap gerak ada di CSS', () => {
    const css = readFileSync('src/kanvas/animasi.css', 'utf8');
    for (const t of ['bronze', 'silver', 'gold', 'platinum']) for (const k of ['masuk', 'gerak', 'buka'] as const) expect(daftarAnimasi(k).some(([, j]) => j.tingkat === t)).toBe(true);
    for (const [id] of daftarAnimasi('masuk')) if (id !== 'kata') expect(css).toContain(`@keyframes kv-${id} `);
    for (const [id] of daftarAnimasi('gerak')) expect(css).toContain(`@keyframes kv-g-${id} `);
  });
});
