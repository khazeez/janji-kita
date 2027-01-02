// node ubah.mjs "Bali" [...]: tema lama menjadi dokumen kanvas di public/templat/<kode>.json
import { buka, tunggu } from './layar.mjs'; import { createRequire } from 'module'; import { createHash } from 'crypto'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
const R = new URL('../../', import.meta.url).pathname.replace(/^\/(\w:)/, '$1').replaceAll('%20', ' '); const sharp = createRequire(R + 'package.json')('sharp');
const AMBIL = readFileSync(new URL('./ambil.js', import.meta.url), 'utf8').replace(/^\/\/.*\n/, '').replace(/;?\s*$/, ''); const r2 = (n) => Math.round(n * 100) / 100; const r1 = (n) => Math.round(n * 10) / 10;
export const kode = (n) => n.toLowerCase().replace(/ /g, '-');
mkdirSync(R + 'public/templat', { recursive: true }); mkdirSync(R + 'public/images/templat', { recursive: true });
const NAMA = { hero: 'Nama dan tanggal', cover: 'Pembuka', open: 'Salam', photo: 'Foto', people: 'Mempelai', quote: 'Kutipan', story: 'Cerita', events: 'Acara', calendar: 'Kalender', count: 'Hitung mundur', gallery: 'Galeri', gift: 'Hadiah', rsvp: 'RSVP', closing: 'Penutup' };
const FS = { hitung: 3.9, acara: 3.9, bulan: 3.7, kalender: 3.9, galeri: 3.9, cerita: 3.9, hadiah: 3.9, rsvp: 3.9, tamu: 3.9, buka: 3.9 };
const l = await buka({ lebar: 375, tinggi: 750, hp: true, skala: 2 });
await l.c('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
const CSS = `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}nextjs-portal,.k-nav,a.fixed{display:none!important}.tema{--screen:750px!important}*{content-visibility:visible!important}html{scrollbar-width:none;scroll-behavior:auto!important}
html.latar [data-hapus],html.latar [data-hapus] *,html.latar [data-foto][data-mode=semua],html.latar [data-foto][data-mode=semua] *{visibility:hidden!important}
html.latar [data-sendiri],html.latar [data-foto][data-mode=sendiri]{visibility:hidden!important}html.latar [data-sendiri]>*,html.latar [data-foto][data-mode=sendiri]>*{visibility:visible}
html.potret,html.potret body,html.potret .tema{background:transparent!important}html.potret *{visibility:hidden!important}html.potret .sorot{visibility:visible!important}html.potret .sorot[data-mode=semua] *:not([data-hapus]){visibility:visible!important}html.potret .sorot[data-mode=kosong]{object-position:-9999px 0!important}html.potret .sorot[data-mode=tanpa-teks]{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}`;
const potong = async (clip) => Buffer.from((await l.c('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...clip, scale: 1 } })).data, 'base64');
const simpan = async (k, png, q = 78) => { const b = await sharp(png).webp({ quality: q, alphaQuality: 80, effort: 5 }).toBuffer(); const h = createHash('sha1').update(b).digest('hex').slice(0, 10); const p = `/images/templat/${k}-${h}.webp`; if (!existsSync(R + 'public' + p)) writeFileSync(R + 'public' + p, b); return p; };
async function latarnya(k, png) {
  const { data, info: { width: w, height: h } } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => { const i = (y * w + x) * 3; return [data[i], data[i + 1], data[i + 2]]; }, hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const a = px(w >> 1, 2), z = px(w >> 1, h - 3); let beda = 0, lin = 0, n = 0;
  for (let y = 0; y < h; y += 7) for (let x = 1; x < w; x += 7) { const c = px(x, y), t = y / h; n++; if (c.some((v, i) => Math.abs(v - a[i]) > 4)) beda++; if (c.some((v, i) => Math.abs(v - (a[i] + (z[i] - a[i]) * t)) > 5)) lin++; }
  if (beda / n < .002) return { warna: hex(a) }; if (lin / n < .004) return { warna: hex(a), warna2: hex(z) };
  const s = await sharp(png).stats(); void s; const rata = async (top) => hex((await sharp(await sharp(png).extract({ left: 0, top, width: 8, height: 6 }).png().toBuffer()).stats()).channels.slice(0, 3).map((c) => c.mean)); return { warna: await rata(0), warna2: await rata(h - 6), gambar: await simpan(k, png, 74) };
}
async function satu(nama, acara, fase, tinggi) {
  const k = kode(nama);
  await l.pergi(`http://localhost:3100/contoh/${encodeURIComponent(nama)}?asli=1&acara=${acara}&to=Nama%20Tamu`); await l.sampai('!!document.querySelector(".tema-cover .k-button, .tema-cover button")'); await tunggu(700);
  if (fase === 'isi') {
    await l.js(`(document.querySelector(".tema-cover .pe-skip")||document.querySelector(".tema-cover .k-button, .tema-cover button")).click()`); await l.sampai('document.querySelector(".tema")?.dataset.phase==="open"', 9000);
    await l.js(`(async()=>{document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager');const H=document.documentElement.scrollHeight;for(let y=0;y<H;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,45))}scrollTo(0,0);await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))})()`);
  }
  await l.js(`(()=>{document.querySelectorAll('[data-muncul]').forEach(e=>{e.dataset.muncul='sudah'});const s=document.createElement('style');s.textContent=${JSON.stringify(CSS)};document.head.append(s)})()`); await l.js('document.fonts.ready.then(()=>1)'); await tunggu(500);
  // Adegan 3D dipasang belakangan dan mengganti gambar sementaranya
  if (await l.js('!!document.querySelector("canvas")')) await tunggu(3500);
  // Permainannya tidak ikut ke kanvas, jadi ajakan mainnya juga tidak
  if (fase === 'cover') await l.js(`(()=>{const s=document.querySelector('.pe-skip');if(!s)return;[...document.querySelectorAll('.pe-cover .k-button')].find(b=>b!==s)?.remove();s.className='k-button';s.textContent='Mulai petualangan';const p=[...document.querySelectorAll('.pe-cover p')].find(x=>/bintang/.test(x.textContent));if(p)p.textContent='Level baru kami dimulai di sini.'})()`);
  const WAKIL = { hitung: '.k-count', bulan: '.s-kalender', galeri: '.k-photos', cerita: '[data-bagian=story]', hadiah: '.k-gifts', acara: '.s-events .s-event' };
  if (fase === 'isi' && tinggi) await l.js(`(()=>{const T=${JSON.stringify(tinggi)},W=${JSON.stringify(WAKIL)};for(const [f,s] of Object.entries(W)){if(!T[f])continue;const e=[...document.querySelectorAll(s)];if(!e.length)continue;const a=e[0].getBoundingClientRect().top,b=Math.max(...e.map(x=>x.getBoundingClientRect().bottom));const d=T[f]*3.75-(b-a);const q=e.at(-1);q.style.setProperty('align-content','start');if(d>0)q.style.marginBottom=(parseFloat(getComputedStyle(q).marginBottom)+d)+'px';else{/* lebih pendek: tarik isi di bawahnya ke atas */q.style.marginBottom=(parseFloat(getComputedStyle(q).marginBottom)+d)+'px'}}})()`);
  const h = await l.js(`(${AMBIL})()`);
  if (process.env.UKUR) return h.batas.map((b) => ({ kunci: b.id, gaya: b.gaya, tinggi: 200, latar: { warna: '#ffffff' }, elemen: h.item.filter((e) => e.jenis === 'fungsi' && (e.y0 + e.y1) / 2 >= b.y0 && (e.y0 + e.y1) / 2 < b.y1).map(({ y0, y1, kiri, kanan, ukuranpx, ...d }) => ({ ...d, x: r2(d.x / 3.75), y: 10, l: r2(d.l / 3.75), t: 10, ukuran: FS[d.fungsi] })) }));
  const gambar = {}; await l.c('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
  for (const e of h.item.filter((i) => i.foto !== undefined)) {
    if (e.l < 2 || e.t < 2) continue;
    await l.js(`document.documentElement.classList.add('potret');document.querySelectorAll('.sorot').forEach(e=>e.classList.remove('sorot'));document.querySelector('[data-foto="${e.foto}"]').classList.add('sorot');0`);
    const png = await potong({ x: e.x, y: e.y + h.atas, width: e.l, height: Math.min(e.t, 2600) }); const s = await sharp(png).stats(); if (s.channels[3].max < 12) continue;
    const t = sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 3 }); let o; try { o = await t.png().toBuffer({ resolveWithObject: true }); } catch { continue; }
    // Garis yang sangat tipis diberi ruang supaya tidak hilang
    if (o.info.width < 10) { const s = 10 - o.info.width, a = s >> 1, off = o.info; o = await sharp(o.data).extend({ left: a, right: s - a, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true }); o.info.trimOffsetLeft = (off.trimOffsetLeft || 0) + a; o.info.trimOffsetTop = off.trimOffsetTop; }
    const [dx, dy] = [-(o.info.trimOffsetLeft || 0) / 2, -(o.info.trimOffsetTop || 0) / 2]; Object.assign(e, { x: e.x + dx, y: e.y + dy, l: o.info.width / 2, t: o.info.height / 2 }); e.y0 = e.y; e.y1 = e.y + e.t; gambar[e.foto] = await simpan(k, o.data);
  }
  // Lengkung atau gerigi bagian yang menjorok ke bagian di sebelahnya
  for (let i = 0; i < h.batas.length && h.batas.length > 1; i++) for (const arah of [-1, 1]) {
    const sasar = h.batas[i + arah]; if (!sasar) continue; const P = 70, y = arah < 0 ? sasar.y1 - P : sasar.y0;
    const ada = await l.js(`(()=>{document.documentElement.classList.add('potret');document.querySelectorAll('.sorot').forEach(e=>e.classList.remove('sorot'));const e=document.querySelector('[data-seksi="${i}"]');if(!e)return 0;const p=['::before','::after'].some(q=>{const c=getComputedStyle(e,q);return c.content!=='none'&&c.content!=='normal'&&c.display!=='none'});if(!p)return 0;e.classList.add('sorot');const r=e.getBoundingClientRect();return [r.top+scrollY-${h.atas},r.bottom+scrollY-${h.atas}]})()`); if (!ada) continue;
    const [y0, y1] = arah < 0 ? [Math.max(sasar.y0, ada[0] - P), Math.min(sasar.y1, ada[0])] : [Math.max(sasar.y0, ada[1]), Math.min(sasar.y1, ada[1] + P)]; if (y1 - y0 < 3) continue;
    const png = await potong({ x: 0, y: y0 + h.atas, width: 375, height: y1 - y0 }); if ((await sharp(png).stats()).channels[3].max < 12) continue;
    let o; try { o = await sharp(png).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 3 }).png().toBuffer({ resolveWithObject: true }); } catch { continue; }
    if (o.info.height < 5) continue; const n = 's' + i + arah; const X = -(o.info.trimOffsetLeft || 0) / 2, Y = y0 - (o.info.trimOffsetTop || 0) / 2; gambar[n] = await simpan(k, o.data); void y;
    h.item.push({ jenis: 'gambar', foto: n, x: X, y: Y, l: o.info.width / 2, t: o.info.height / 2, y0: Y, y1: Y + o.info.height / 2, nama: 'Sambungan' });
  }
  await l.js(`document.documentElement.classList.remove('potret');document.documentElement.classList.add('latar');0`); await l.c('Emulation.setDefaultBackgroundColorOverride', {}); await tunggu(150);
  const bagian = [];
  for (const b of h.batas) {
    const tg = b.y1 - b.y0; const latar = await latarnya(k, await potong({ x: 0, y: b.y0 + h.atas, width: 375, height: tg }));
    const el = h.item.filter((e) => { const irisan = Math.min(e.y1, b.y1) - Math.max(e.y0, b.y0); const induk = (e.y0 + e.y1) / 2 >= b.y0 && (e.y0 + e.y1) / 2 < b.y1; return induk || ((e.jenis === 'aset' || e.jenis === 'gambar' || e.jenis === 'bentuk') && irisan > 6 && irisan > (e.y1 - e.y0) * .04); });
    bagian.push({ kunci: b.id, gaya: b.gaya, tinggi: r2(tg / 3.75), latar, elemen: el.filter((e) => e.foto === undefined || gambar[e.foto]).map((e) => { const { foto, y0, y1, kiri, kanan, pas, tag, tanda, ukuranpx, y50, src, ...d } = e; const g = foto !== undefined ? gambar[foto] : src; return { ...d, x: r2(e.x / 3.75), y: r2((e.y - b.y0) / 3.75), l: r2(e.l / 3.75), t: r2(Math.max(e.t, 1) / 3.75), ...(g && { foto: { src: g, x: 50, y: 50, zoom: 1 } }), ...(e.jenis === 'fungsi' && { ukuran: FS[e.fungsi], ...(tinggi?.[e.fungsi] && { t: tinggi[e.fungsi] }) }), tag, tanda }; }) });
  }
  return bagian;
}
const TINGGI = (k) => (existsSync(`tinggi-${k}.json`) ? JSON.parse(readFileSync(`tinggi-${k}.json`, 'utf8')) : undefined);
for (const nama of process.argv.slice(2)) {
  const a = Date.now(); const k = kode(nama); try {
    const hasil = {}; for (const [v, acara] of [['nikah', 'wedding'], ['lain', 'birthday']]) { const T = TINGGI(k)?.[v]; hasil[v] = [...await satu(nama, acara, 'cover'), ...await satu(nama, acara, 'isi', T)]; hasil[v === 'nikah' ? 'data' : 'dataLain'] = await l.js('(({invitationDataUser:u,invitationEvent:e})=>({u,e}))(window.contoh)'); }
    writeFileSync(`mentah-${k}.json`, JSON.stringify(hasil)); console.log(nama, hasil.nikah.map((b) => `${b.kunci}:${b.tinggi | 0}/${b.elemen.length}${b.latar.gambar ? 'g' : ''}`).join(' '), Math.round((Date.now() - a) / 1000) + 'd');
  } catch (e) { console.log('GAGAL', nama, e.message.slice(0, 300), l.galat.slice(0, 2)); } }
await l.tutup();
