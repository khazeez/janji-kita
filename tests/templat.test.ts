import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tingkatAset } from '@/lib/asetHiasan';
import { asetDokumen, bacaDokumen, type Dokumen, type ElFungsi, type ElTeks } from '@/lib/dokumen';
import { BAWAAN_TEMPLAT, kodeTemplat } from '@/lib/templat/bawaan';
import { sesuaikan } from '@/lib/templat/muat';
import { terbuka } from '@/lib/tingkat';
import { bagianKosong, isianTeks } from '@/kanvas/isian';
import { geserTurun, tambahanTinggi } from '@/kanvas/geser';
import { getInvitationView } from '@/lib/invitation';
import { temaDasar, VARIAN } from '@/theme/varian';
import type { AllInvitationData } from '@/types/interface';

const PLATINUM = ['Petualangan', 'Kinetik', 'Jawa', 'Manga'];
const SILVER = ['Glasses', 'Poster', 'Aurora', 'Coretan', 'Monokrom', 'Origami'];
/** Tidak ditawarkan lagi; kodenya disimpan untuk undangan lama */
const DILEPAS = ['Traditional', 'Lorong', 'Pecel Lele'];
const TEMA = [...new Set([...readFileSync('src/theme/registry.ts', 'utf8').matchAll(/^ {2}'?([A-Z][\w ]+?)'?: dynamic/gm)].map((m) => m[1]))].filter((n) => !DILEPAS.includes(n)).concat(Object.keys(VARIAN));
const berkas = (nama: string) => `public/templat/${kodeTemplat(nama)}.json`;
const baca = (nama: string) => JSON.parse(readFileSync(berkas(nama), 'utf8')) as Record<'nikah' | 'lain', Dokumen>;
const teks = (d: Dokumen) => d.bagian.flatMap((b) => b.elemen.filter((e): e is ElTeks => e.jenis === 'teks'));
const blok = (d: Dokumen) => d.bagian.flatMap((b) => b.elemen.filter((e): e is ElFungsi => e.jenis === 'fungsi')).map((e) => e.fungsi);

describe('template bergambar di kanvas', () => {
  it('semua tema punya berkasnya, dan tidak ada yang tersisa', () => {
    expect(TEMA.length).toBeGreaterThan(35);
    expect(readdirSync('public/templat').sort()).toEqual(TEMA.map((n) => `${kodeTemplat(n)}.json`).sort());
  });
  it.each(TEMA)('%s lengkap dan bisa disimpan apa adanya', (nama) => {
    const isi = baca(nama);
    for (const d of [isi.nikah, isi.lain]) {
      expect(JSON.parse(JSON.stringify(bacaDokumen(d)))).toEqual(d);
      const f = blok(d);
      for (const perlu of ['buka', 'tamu', 'hitung', 'acara', 'rsvp', 'hadiah'] as const) expect(f, perlu).toContain(perlu);
      expect(d.bagian.filter((b) => b.pembuka)).toHaveLength(1);
      expect(teks(d).some((t) => t.isian === 'nama' || t.isian === 'nama1')).toBe(true);
      expect(teks(d).some((t) => t.isian === 'tanggal')).toBe(true);
      // Semua gambarnya ada
      for (const [, src] of JSON.stringify(d).matchAll(/"(\/images\/[^"]+)"/g)) expect(existsSync(`public${src}`), src).toBe(true);
    }
    expect(blok(isi.nikah)).toContain('galeri');
    expect(statSync(berkas(nama)).size).toBeLessThan(60_000);
  });
  it.each(TEMA)('%s tidak menyisakan nama atau tanggal contoh', (nama) => {
    const { nikah, lain } = baca(nama);
    for (const t of [...teks(nikah), ...teks(lain)].filter((e) => !e.isian)) expect(t.isi).not.toMatch(/\b20\d\d\b|\b(Januari|Februari|Maret|April|Agustus|Oktober)\b|@contoh/);
    // Nama contohnya sendiri hanya boleh ada di tulisan yang mengikuti data
    const contoh = teks(nikah).filter((e) => e.isian && /^(nama1|nama2|lengkap)/.test(e.isian)).map((e) => e.isi).filter((s) => s.length > 3);
    for (const t of teks(nikah).filter((e) => !e.isian)) for (const s of contoh) expect(t.isi).not.toContain(s);
  });
  it('hiasan di atas tingkat templatenya tercatat sebagai bawaan', () => {
    for (const nama of TEMA) {
      const tingkat = PLATINUM.includes(temaDasar(nama)) ? 'platinum' : SILVER.includes(temaDasar(nama)) ? 'silver' : 'gold';
      const lebih = Object.values(baca(nama)).flatMap((d) => [...asetDokumen(d)]).filter((a) => !terbuka(tingkatAset(a), tingkat));
      expect(lebih.filter((a) => !BAWAAN_TEMPLAT[kodeTemplat(nama)]?.includes(a)), nama).toEqual([]);
    }
  });
  it('acara lain memakai judulnya sendiri', () => {
    const { lain } = baca('Jawa');
    const d = sesuaikan(lain, 'corporate', 'Rapat Akbar');
    expect(JSON.stringify(d)).not.toContain('Ulang Tahun Raka');
    expect(sesuaikan(lain, 'wedding', 'x')).toBe(lain);
  });
});

const data = {
  eventCategory: 'wedding', invitationEvent: [{ eventId: 'e', eventType: 'AKAD', startTime: '2027-03-05T01:00:00.000Z', endTime: '2027-03-05T02:00:00.000Z', location: '', locationDetail: '' }],
  invitationDataUser: { groomNickName: 'Ari', brideNickName: 'Bela', groomParentName: 'Bapak Joko', galleryPhotos: [] },
} as unknown as AllInvitationData;
const sumber = { data, view: getInvitationView(data) };

describe('isi kanvas mengikuti data', () => {
  const t = (o: Partial<ElTeks>) => isianTeks({ jenis: 'teks', isi: 'contoh', ...o } as ElTeks, { ...sumber, editor: false });
  it('angka tanggal dan tulisan di depannya', () => {
    expect([t({ isian: 'angkahari' }), t({ isian: 'angkabulan' })]).toEqual(['05', '03']);
    expect(t({ isian: 'ortu1', awalan: 'Putra dari' })).toBe('Putra dari Bapak Joko');
    expect(t({ isian: 'ortu2', awalan: 'Putri dari' })).toBe('');
  });
  it('bagian yang datanya kosong tidak tampil ke tamu', () => {
    const b = (fungsi: string, lentur: boolean) => ({ id: 'b', nama: '', tinggi: 100, latar: { warna: '#ffffff' }, elemen: [{ id: 'f', jenis: 'fungsi', fungsi, lentur, x: 0, y: 0, l: 10, t: 10 }] }) as never;
    expect(bagianKosong(b('galeri', true), sumber)).toBe(true);
    expect(bagianKosong(b('galeri', false), sumber)).toBe(false);
    expect(bagianKosong(b('acara', true), sumber)).toBe(false);
  });
  it('blok lentur menyusut, blok biasa tidak', () => {
    const el = (lentur: boolean) => [{ id: 'f', jenis: 'fungsi', fungsi: 'acara', lentur, x: 0, y: 10, l: 80, t: 60 }, { id: 't', jenis: 'teks', x: 0, y: 80, l: 10, t: 5 }] as never[];
    expect(geserTurun(el(true)[1], el(true), { f: 40 })).toBe(-20);
    expect(tambahanTinggi({ elemen: el(true) }, { f: 75 })).toBe(15);
    expect(geserTurun(el(false)[1], el(false), { f: 40 })).toBe(0);
  });
  it('garis tepi huruf dan foto hitam putih tetap tersimpan', () => {
    const d = bacaDokumen({ bagian: [{ id: 'b', elemen: [{ id: 'a', jenis: 'teks', isi: 'x', garis: '#112233', tebalgaris: 2, hampa: true }, { id: 'c', jenis: 'bingkai', mono: true }, { id: 'd', jenis: 'teks', isi: 'x', hampa: true }] }] });
    expect(d.bagian[0].elemen[0]).toMatchObject({ garis: '#112233', tebalgaris: 2, hampa: true });
    expect(d.bagian[0].elemen[1]).toMatchObject({ mono: true });
    expect(d.bagian[0].elemen[2]).not.toHaveProperty('hampa');
  });
});
