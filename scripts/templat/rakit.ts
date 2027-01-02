// mentah-<kode>.json → public/templat/<kode>.json. Dijalankan oleh jalan.sh.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { bacaDokumen } from '@/lib/dokumen';
import { tingkatAset } from '@/lib/asetHiasan';
import { GERAK, MASUK } from '@/lib/animasi';
import { peringkat, terbuka, type Tingkat } from '@/lib/tingkat';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import { temaDasar, VARIAN } from '@/theme/varian';
const S = process.env.S!, R = process.cwd(), SINI = `${R}/scripts/templat`;
const kode = (n: string) => n.toLowerCase().replace(/ /g, '-');
const TIER: Record<string, Tingkat> = JSON.parse(readFileSync(SINI + '/tier.json', 'utf8'));
const BUKA: Record<string, string> = { Bali: 'pintu', Beludru: 'tirai', Coretan: 'geser', Gulungan: 'lipat', Hindu: 'pintu', Islami: 'pintu', Jawa: 'pintu', Katolik: 'pintu', Kinetik: 'lingkar', Lorong: 'lingkar', Manga: 'geser', Minang: 'pintu', Monokrom: 'naik', Origami: 'lipat', Pahlawan: 'lingkar', 'Pecel Lele': 'naik', Petualangan: 'lingkar', Poster: 'geser', Robotika: 'lingkar', Samudra: 'geser', Shinobi: 'geser', Glasses: 'pudar', Aurora: 'pudar' };
const MASUKNYA: Record<string, string[]> = { naik: ['naik'], samping: ['kiri', 'kanan'], zoom: ['membesar'], lipat: ['balik', 'membesar'], pudar: ['muncul'], jatuh: ['turun'], putar: ['gulung'], buka: ['sapu'], balik: ['balik'] };
const JUDUL: Record<string, string> = { sapu: 'sapu', naik: 'naik', rapat: 'membesar', ketik: 'kata', cap: 'cap' };
const NAMA: Record<string, string> = { hero: 'Nama dan tanggal', cover: 'Pembuka', open: 'Salam', photo: 'Foto', people: 'Mempelai', quote: 'Kutipan', story: 'Cerita', events: 'Acara', calendar: 'Kalender', count: 'Hitung mundur', gallery: 'Galeri', gift: 'Hadiah', rsvp: 'RSVP', closing: 'Penutup' };
const TANDA: Record<string, string> = { salam: 'Salam', isi: 'Kalimat', tanggal: 'Tanggal', label: 'Keterangan', 'kutipan-isi': 'Kutipan', 'kutipan-asal': 'Asal kutipan' };
const gerakTema: Record<string, { masuk?: string; judul?: string }> = JSON.parse(readFileSync(SINI + '/gerak.json', 'utf8'));
const r2 = (n: number) => Math.round(n * 100) / 100;
/* eslint-disable @typescript-eslint/no-explicit-any */
for (const nama of process.argv.slice(2)) {
  const k = kode(nama), f = `${S}/mentah-${k}.json`; if (!existsSync(f)) { console.log('tidak ada', nama); continue; }
  const m = JSON.parse(readFileSync(f, 'utf8')); const tier = TIER[nama], dasar = temaDasar(nama); const boleh = (t: Tingkat) => terbuka(t, tier);
  const gt = { ...gerakTema[dasar], ...VARIAN[nama] }; const cocok = (daftar: string[], awal: string) => daftar.find((x) => x in MASUK && boleh((MASUK as any)[x].tingkat)) || awal;
  const ekstra = new Set<string>(); const hasil: any = {}; const curiga = new Set<string>();
  for (const v of ['nikah', 'lain'] as const) {
    const d = v === 'nikah' ? m.data : m.dataLain, u = d.u, ev = d.e[0]; let n = 0;
    const norm = (s?: string) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const peta: [string, string][] = v === 'nikah' ? [['nama', `${u.groomNickName} & ${u.brideNickName}`], ['nama1', u.groomNickName], ['nama2', u.brideNickName], ['lengkap1', u.groomFullName], ['lengkap2', u.brideFullName], ['ortu1', u.groomParentName], ['ortu2', u.brideParentName], ['ig1', '@' + u.groomInstagram], ['ig2', '@' + u.brideInstagram]] : [['nama', 'Ulang Tahun Raka'], ['lengkap1', u.groomFullName || 'Raka Pratama'], ['nama1', u.groomNickName || 'Raka'], ['ortu1', u.groomParentName || 'Bapak Ahmad & Ibu Siti'], ['ig1', '@' + u.groomInstagram]];
    if (ev) peta.push(['tanggal', formatEventDate(ev.startTime)], ['jam', formatEventTime(ev.startTime, ev.endTime)], ['tempat', ev.location], ['alamat', ev.locationDetail]);
    const isianDari = (e: any) => { if (e.isian) return e.isian; const t = norm(e.isi); const p = peta.find(([, s]) => s && norm(s) === t); if (p) return p[0]; if (/^ortu(\d)/.test(e.tanda || '')) return 'ortu' + (+e.tanda.slice(4, 5) + 1); if (/^(putr[ai]|putra\/putri) dari/.test(t)) return t.includes(norm(u.brideParentName)) && v === 'nikah' ? 'ortu2' : 'ortu1'; return undefined; };
    const bagian = m[v].map((b: any, i: number) => {
      const urut = [...b.elemen].sort((x: any, y: any) => x.y - y.y); let taburan = 0;
      const depan = (e: any) => (e.jenis === 'fungsi' ? 2 : e.jenis === 'teks' ? 1 : e.nama === 'Sambungan' ? .5 : e.y + e.t > b.tinggi + 1 || e.y < -1 ? .7 : 0);
      const elemen = [...b.elemen].sort((x: any, y: any) => depan(x) - depan(y)).flatMap((e: any): any[] => {
        const { tag, tanda, ...s } = e; const o: any = { ...s, id: `${k.slice(0, 3)}${v[0]}${i}x${++n}` };
        if ((o.jenis === 'gambar' || o.jenis === 'aset') && (o.t < 1 || o.l < 1 || o.y > b.tinggi - 1 || o.y + o.t < 1)) return [];
        if (o.gerak === 'hanyut' || o.gerak === 'kelip') { if (o.y < 2) o.y = [b.tinggi * .24, b.tinggi * .4, b.tinggi * .66, b.tinggi * .74, b.tinggi * .12][taburan % 5]; taburan++; }
        if (o.gerak && !boleh((GERAK as any)[o.gerak].tingkat)) o.gerak = boleh(GERAK.ayun.tingkat) && o.gerak === 'ayun' ? 'ayun' : 'apung';
        if (o.jenis === 'aset') { o.nama = undefined; if (!boleh(tingkatAset(o.aset))) ekstra.add(o.aset); }
        if (o.jenis === 'teks') { if (/^Buka \d/.test(o.isi)) o.isi = 'Jam buka'; o.isian = isianDari(e); o.nama = o.nama || TANDA[tanda] || (/^peran/.test(tanda || '') ? 'Sebutan' : undefined); if (o.isian) { o.nama = undefined; if (/^ortu/.test(o.isian)) { const aw = /^(putr\S*) dari/i.exec(e.isi); if (aw) o.awalan = `${aw[1]} dari`; } if (/^ortu/.test(o.isian)) o.isi = v === 'nikah' && o.isian === 'ortu2' ? u.brideParentName : u.groomParentName || 'Bapak Ahmad & Ibu Siti'; } else { const t = norm(o.isi); if (!/ulang tahun raka/.test(t) && (/\d{2}[.:]\d{2}|20\d\d|maret|februari|april/.test(t) || [u.groomNickName, u.brideNickName, ev?.location].some((w: string) => w && w.length > 3 && t.includes(norm(w))))) curiga.add(`${b.kunci}: ${o.isi.replace(/\n/g, '|').slice(0, 70)}`); } }
        if (o.jenis === 'bingkai') o.foto = undefined;
        if (o.jenis === 'fungsi' && (o.fungsi === 'tamu' || o.fungsi === 'buka')) { const t = Math.min(14, o.x - 2, 98 - o.x - o.l); if (o.rata !== 'kiri' && t > 0) { o.x -= t; o.l += 2 * t; } else if (o.rata === 'kiri') o.l = Math.min(98 - o.x, o.l + 30); }
        if (o.jenis === 'fungsi' && o.fungsi === 'bulan' && o.gaya !== 'sobek' && o.l < 74) { o.x = Math.max(6, o.x - (74 - o.l) / 2); o.l = 74; }
        // Geraknya mengikuti tema asalnya; yang sudah bergerak terus cukup memudar
        const ke = Math.max(0, urut.indexOf(e)); const jd = JUDUL[gt.judul || ''];
        const besar = o.jenis === 'teks' && (tag === 'H1' || tag === 'H2'); const daftar = MASUKNYA[gt.masuk || 'naik'] || ['naik'];
        if (b.kunci !== 'cover' || o.jenis === 'teks') o.masuk = o.y <= 0 || o.l >= 99 ? undefined : besar ? cocok([jd], 'naik') : o.jenis === 'aset' || o.jenis === 'gambar' || o.jenis === 'bentuk' ? 'muncul' : daftar.length > 1 && daftar[0] === 'kiri' ? cocok([daftar[(o.x + o.l / 2 > 52 ? 1 : 0)]], 'naik') : cocok(daftar, 'naik');
        if (o.masuk) o.jeda = r2(Math.min(.6, (ke % 5) * .12)) || undefined;
        return [o];
      });
      const buka = BUKA[dasar] || 'naik'; if (b.kunci === 'cover' && buka === 'tirai') b.latar.warna = '#' + [1, 3, 5].map((q) => Math.min(255, Math.round(parseInt(b.latar.warna.slice(q, q + 2), 16) * 1.35)).toString(16).padStart(2, '0')).join(''); if (b.kunci === 'cover') ekstra.add(`animasi:buka-${buka}`);
      return { id: `${k.slice(0, 3)}${v[0]}b${i}`, nama: v === 'lain' && b.kunci === 'people' ? 'Yang punya acara' : NAMA[b.kunci] || 'Bagian', tinggi: b.tinggi, latar: b.latar, elemen, ...(b.kunci === 'cover' && { pembuka: true, buka }) };
    });
    const rapi = bacaDokumen({ bagian }); const jum = (x: any) => x.bagian.reduce((a: number, b: any) => a + b.elemen.length, 0); if (jum(rapi) !== jum({ bagian })) console.log(nama, v, 'terbuang', jum({ bagian }) - jum(rapi)); hasil[v] = rapi;
  }
  const out = JSON.stringify(hasil); writeFileSync(`${R}/public/templat/${k}.json`, out);
  const gamb = new Set([...out.matchAll(/\/images\/templat\/[\w-]+\.webp/g)].map((x) => x[0]));
  writeFileSync(`${S}/ekstra-${k}.json`, JSON.stringify([...ekstra].filter((a) => a.startsWith('animasi:') ? peringkat(tingkatAset(a)) > peringkat(tier) : true)));
  console.log(nama, tier, (out.length / 1024 | 0) + 'KB', gamb.size + ' gambar', 'ekstra', [...ekstra].length, curiga.size ? 'CURIGA ' + [...curiga].join(' ;; ') : '');
}
