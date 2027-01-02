// Dijalankan di dalam halaman tema. Mengembalikan elemen kanvas; yang harus difoto ditandai data-foto.
(tinggiBlok) => {
  const LB = innerWidth / 100, r2 = (n) => Math.round(n * 100) / 100;
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const warna = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return { hex: '#' + [0, 1, 2].map((i) => d[i].toString(16).padStart(2, '0')).join(''), a: d[3] / 255 }; };
  const cs = (e, p) => getComputedStyle(e, p);
  const klip = (c) => (/^inset\(0(px|%)?\)$/.test(c.clipPath) ? 'none' : c.clipPath);
  const cover = document.querySelector('.tema-cover'); const akar = cover || document.querySelector('.tema-main');
  const atas = akar.getBoundingClientRect().top + scrollY;
  // ---- Bagian: mulai dari ujung bagian sebelumnya, jadi hiasan di sambungan ikut bagian sesudahnya
  const batas = [];
  if (cover) batas.push({ id: 'cover', y0: 0, y1: innerHeight });
  else {
    let y = 0;
    for (const s of akar.querySelectorAll('section')) { if (s.parentElement.closest('section')) continue; const b = s.getBoundingClientRect().bottom + scrollY - atas; if (b - y < 20) continue; s.dataset.seksi = batas.length; batas.push({ id: s.dataset.susun || s.className.match(/s-(\w+)/)?.[1] || 'x', kelas: s.className, gaya: s.dataset.gaya, judul: s.querySelector('h2')?.innerText, y0: y, y1: b }); y = b; }
  }
  const item = []; let nfoto = 0;
  const matriks = (e) => { let m = new DOMMatrix(); for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = cs(n); let t = c.transform === 'none' ? new DOMMatrix() : new DOMMatrix(c.transform); if (c.rotate !== 'none') t = new DOMMatrix(`rotate(${c.rotate})`).multiply(t); if (c.scale !== 'none') { const s = c.scale.split(' ').map(Number); t = new DOMMatrix().scale(s[0], s[1] ?? s[0]).multiply(t); } m = new DOMMatrix([t.a, t.b, t.c, t.d, 0, 0]).multiply(m); } return m; };
  const kotak = (e) => {
    const r = e.getBoundingClientRect(), m = matriks(e), cer = m.a * m.d - m.b * m.c < 0;
    const sx = Math.hypot(m.a, m.b) || 1, sy = Math.hypot(m.c, m.d) || 1;
    let w = (e.offsetWidth || r.width) * (e.offsetWidth ? sx : 1), h = (e.offsetHeight || r.height) * (e.offsetHeight ? sy : 1);
    let put = Math.atan2(m.b, m.a) * 180 / Math.PI; if (cer) put = Math.atan2(-m.b, -m.a) * 180 / Math.PI;
    if (Math.abs(put) < .3) put = 0; if (!e.offsetWidth) { w = r.width; h = r.height; }
    const cx = r.left + r.width / 2, cy = r.top + scrollY - atas + r.height / 2;
    return { x: cx - w / 2, y: cy - h / 2, l: w, t: h, putar: put ? r2(put) : undefined, balik: cer || undefined, kiri: r.left, kanan: r.right, y0: cy - r.height / 2, y1: cy + r.height / 2 };
  };
  const tampak = (e) => { const c = cs(e), r = e.getBoundingClientRect(); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > .03 && r.width > 1 && r.height > 1 && r.right > 1 && r.left < innerWidth - 1 && !(c.position === 'absolute' && r.width <= 1.5); };
  const pudar = (e) => { let o = 1; for (let n = e; n && n !== akar; n = n.parentElement) o *= +cs(n).opacity; return o < .98 ? r2(o) : undefined; };
  const ambil = (e, d, hapus = true) => { const k = kotak(e); const o = pudar(e); item.push({ ...k, ...(o && { pudar: o }), ...d }); if (hapus) e.dataset.hapus = ''; };
  const foto = (e, nama, mode) => { const n = nfoto++; e.dataset.foto = n; e.dataset.mode = mode; let r = e.getBoundingClientRect(); if (mode === 'semua' && e.querySelector) { const q = [e, ...e.querySelectorAll('*')].map((n) => n.getBoundingClientRect()).filter((n) => n.width > 1 && n.height > 1 && n.right > 0 && n.left < innerWidth); if (q.length && !(cs(e).overflow !== 'visible' || klip(cs(e)) !== 'none')) r = { left: Math.min(...q.map((n) => n.left)), right: Math.max(...q.map((n) => n.right)), top: Math.min(...q.map((n) => n.top)), bottom: Math.max(...q.map((n) => n.bottom)) }; } const p = mode === 'semua' ? 24 : 70; const L = Math.max(0, r.left - p), R = Math.min(innerWidth, r.right + p), A = Math.max(0, r.top + scrollY - p), B = r.bottom + scrollY + p; item.push({ jenis: 'gambar', foto: n, x: L, y: A - atas, l: R - L, t: B - A, y0: A - atas, y1: B - atas, nama, pas: 1, gerak: mode === 'semua' ? gerak(e) : undefined }); };
  // Wadah yang memotong gambar di tengah bagian: gambarnya difoto sudah terpotong. Kalau potongannya pas di tepi bagian, cukup dibatasi.
  const terpotong = (e) => {
    const r = e.getBoundingClientRect(), sek = (e.closest('section') || akar).getBoundingClientRect(); let a = -1e9, b = 1e9, potong = false;
    for (let n = e.parentElement; n && n !== akar && n.tagName !== 'SECTION'; n = n.parentElement) { const c = cs(n); if (c.overflow === 'visible' && c.overflowY === 'visible' && klip(c) === 'none') continue; const q = n.getBoundingClientRect();
      if (klip(c) !== 'none') potong = true;
      if (r.top < q.top - 2) { if (q.top > sek.top + 3) potong = true; a = Math.max(a, q.top); } if (r.bottom > q.bottom + 2) { if (q.bottom < sek.bottom - 3) potong = true; b = Math.min(b, q.bottom); } if (r.left < q.left - 2 && q.left > 3 || r.right > q.right + 2 && q.right < innerWidth - 3) potong = true; }
    const s = e.closest('section'); if (s && cs(s).overflow !== 'visible') { a = Math.max(a, sek.top); b = Math.min(b, sek.bottom); }
    return { potong, a: a + scrollY - atas, b: b + scrollY - atas };
  };
  const hiasan = (e, d) => { const t = terpotong(e); if (t.potong) return foto(e, 'Gambar', 'semua'); ambil(e, d); const o = item.at(-1); o.y0 = Math.max(o.y0, t.a); o.y1 = Math.min(o.y1, t.b); };
  const gerak = (e) => { for (let n = e, i = 0; n && i < 5 && n !== akar; n = n.parentElement, i++) { const m = (n.className?.baseVal ?? n.className ?? '').match(/\bg-(ayun|apung|putar)\b/); if (m) return m[1]; const t = (n.className?.baseVal ?? n.className ?? '').match(/s-tabur-(\w+)/); if (t) return { jatuh: 'hanyut', naik: 'hanyut', kelip: 'kelip', lintas: 'hanyut' }[t[1]]; } const dalam = e.querySelector?.('.g-ayun,.g-apung,.g-putar'); return dalam ? dalam.className.match(/g-(ayun|apung|putar)/)[1] : undefined; };
  const keluarga = (e) => { const c = cs(e), d = c.getPropertyValue('--f-display').trim(), b = c.getPropertyValue('--f-body').trim(), f = c.fontFamily.split(',')[0].replace(/["']/g, '').trim(); const p = (s) => s.split(',')[0].replace(/["']/g, '').trim(); return d && f === p(d) ? 'tema' : b && f === p(b) ? 'isi' : !d && !b ? 'isi' : /mono/i.test(f) ? 'mesin' : ''; };
  const bercat = (e, p) => { const c = cs(e, p); if (p && (c.content === 'none' || c.content === 'normal' || c.display === 'none')) return 0; if (p && +c.opacity < .03) return 0; const g = warna(c.backgroundColor).a > .02, im = c.backgroundImage !== 'none', br = ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat(c['border' + s + 'Width']) > 0 && c['border' + s + 'Style'] !== 'none' && warna(c['border' + s + 'Color']).a > .02).length, sh = c.boxShadow !== 'none', tx = p && c.content.replace(/["']/g, '').trim(); return g || im || br || sh || tx ? { g, im, br, sh, tx, c } : 0; };
  const fungsi = (els, f, lain = {}) => {
    els = els.filter(tampak); if (!els.length) return;
    const ks = els.map(kotak); const x = Math.min(...ks.map((k) => k.kiri)), R = Math.max(...ks.map((k) => k.kanan)), y = Math.min(...ks.map((k) => k.y0)), B = Math.max(...ks.map((k) => k.y1));
    const e = els[0], isi = e.querySelector('p, dd, li, span') || e, tb = els.map((q) => q.matches('.k-button') ? q : q.querySelector('.k-button')).find(Boolean) || document.querySelector('.k-button');
    const akunt = cs(e), ak = tb ? warna(cs(tb).backgroundColor) : { a: 0 }; const V = (...n) => n.map((q) => akunt.getPropertyValue(q).trim()).find(Boolean); const milik = els.some((q) => q.matches('.k-button') || q.querySelector('.k-button')); const aksen = milik && ak.a > .5 && f !== 'acara' ? ak.hex : warna((f === 'hitung' || f === 'acara' ? V('--angka', '--accent') : f === 'bulan' ? V('--pita', '--accent') : V('--accent')) || ak.hex || '#333').hex; const perataan = /left|start/.test(cs(isi).textAlign) && !/center/.test(cs(e.parentElement).alignItems + cs(e.parentElement).justifyItems) ? 'kiri' : undefined;
    let kartu; const wadah = lain.kartu && document.querySelector(lain.kartu) || e; const kc = warna(cs(wadah).backgroundColor); const gr = (q) => { const g = cs(q).backgroundImage; if (g === 'none' || /url\(/.test(g)) return; const m = (g.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8}|oklch\([^)]*\)|color\([^)]*\))/gi) || []).map(warna).filter((z) => z.a > .55); return m.length ? m[m.length >> 1].hex : undefined; }; if (kc.a > .5) kartu = kc.hex; else kartu = lain.kartu || f === 'acara' ? gr(wadah) : undefined; let tintaKotak; if (f === 'hitung') { const a1 = e.firstElementChild, dd = e.querySelector('dd'), dc = dd && warna(cs(dd).backgroundColor); if (dc?.a > .5) { kartu = dc.hex; lain.gaya ||= 'kotak'; tintaKotak = warna(cs(e.querySelector('dt') || e).color).hex; lain.angka = warna(cs(dd).color).hex; } const ac = a1 && warna(cs(a1).backgroundColor); if (ac?.a > .5) { kartu = ac.hex; lain.gaya ||= 'kotak'; const hd = e.closest('section')?.querySelector('h2'); if (hd) tintaKotak = warna(cs(hd).color).hex; } }
    const rb = tb ? parseFloat(cs(tb).borderTopLeftRadius) : 99; const teksW = warna(cs(isi).color);
    item.push({ jenis: 'fungsi', fungsi: f, x: Math.max(0, x), y, l: Math.min(innerWidth, R) - Math.max(0, x), t: B - y, y0: y, y1: B, huruf: 'isi', warna: tintaKotak || teksW.hex, aksen: lain.angka || (tintaKotak ? teksW.hex : aksen), mono: f === 'galeri' && /grayscale/.test(cs(e.querySelector('img') || e).filter) || undefined, latar: kartu, radius: rb >= 20 ? undefined : r2(rb / LB), ukuranpx: parseFloat(cs(isi).fontSize), rata: ['acara', 'hitung', 'tamu'].includes(f) ? perataan : undefined, ...lain, kartu: undefined, angka: undefined });
    els.forEach((q) => { q.dataset.hapus = ''; });
  };
  const INLINE = new Set(['inline', 'inline-block', 'contents', 'ruby']);
  const daunTeks = (e) => { const t = e.innerText?.trim(); if (!t) return false; if (e.querySelector('img,svg,canvas,.a-siluet,button,[data-hapus],[data-foto]')) return false; const langsung = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); return langsung || ((/^(H1|H2|H3|P|BLOCKQUOTE|FIGCAPTION|DT|DD)$/.test(e.tagName)) && [...e.children].every((c) => INLINE.has(cs(c).display) || ['EM', 'SPAN', 'BR', 'B', 'I', 'STRONG'].includes(c.tagName))); };
  const teks = (e) => {
    const c = cs(e), f = keluarga(e); const isi = e.innerText.replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
    const aneh = !f || c.writingMode !== 'horizontal-tb'; const nama = e.tagName === 'H1' ? 'Nama' : e.tagName === 'H2' ? 'Judul' : undefined;
    const aks = /[^\u0000-\u024f\u2000-\u2044\u20a0-\u20cf ]/.test(isi);
    if (aneh || aks) return foto(e, aks ? 'Aksara' : 'Tulisan hias', 'semua');
    let w = warna(c.webkitTextFillColor || c.color); if (w.a < .3) w = warna(c.color); if (w.a < .3) { const s = e.querySelector('*'); w = s ? warna(cs(s).color) : w; } const klip = (c.webkitBackgroundClip || c.backgroundClip) === 'text'; if (klip) { const m = c.backgroundImage.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8}|oklch\([^)]*\))/gi); const mm = (m || []).map(warna).filter((q) => q.a > .6); if (mm.length) w = mm[Math.floor((mm.length - 1) / 2)]; }
    const sendiri = bercat(e), ps = [bercat(e, '::before'), bercat(e, '::after')].filter(Boolean); let latar;
    if ((sendiri && !klip) || ps.length) { if (sendiri && sendiri.g && !sendiri.im && !sendiri.br && !sendiri.sh && !/grad|polygon|path|inset\(.*[1-9]/.test(c.clipPath) && !ps.length && parseFloat(c.borderTopLeftRadius) < 12 && warna(c.backgroundColor).a > .9) latar = warna(c.backgroundColor).hex; else foto(e, 'Hiasan tulisan', 'tanpa-teks'); }
    const rg = document.createRange(); rg.selectNodeContents(e); const rr = rg.getBoundingClientRect(); const k = kotak(e); const ts = parseFloat(c.webkitTextStrokeWidth) || 0, tc = ts && warna(c.webkitTextStrokeColor), hampa = ts && warna(c.webkitTextFillColor || c.color).a < .3;
    const pl = parseFloat(c.paddingLeft), pr = parseFloat(c.paddingRight), pt = parseFloat(c.paddingTop), pb = parseFloat(c.paddingBottom);
    const fs = parseFloat(c.fontSize) * (Math.hypot(matriks(e).a, matriks(e).b) || 1); const lh = c.lineHeight === 'normal' ? 1.25 : parseFloat(c.lineHeight) / parseFloat(c.fontSize);
    const rt = ['center', '-webkit-center'].includes(c.textAlign) ? 'tengah' : ['right', 'end'].includes(c.textAlign) ? 'kanan' : 'kiri';
    let x = k.x + (latar ? 0 : pl), l = k.l - (latar ? 0 : pl + pr), ra = rt; if (c.display.includes('flex') || c.display.includes('grid')) { if (/center/.test(c.justifyContent + c.justifyItems + c.placeItems)) ra = 'tengah'; }
    // Kotak yang menyusut pas di tulisannya dilebarkan sedikit, supaya nama yang lebih panjang tetap muat
    if (['inline', 'inline-block', 'inline-flex'].includes(c.display) || l - rr.width < 6) { const pj = cs(e.parentElement).textAlign; if (ra === 'kiri' && /center/.test(pj + cs(e.parentElement).justifyItems + cs(e.parentElement).alignItems)) ra = 'tengah'; const tbh = Math.min(l * .25 + 8, 60); if (!latar) { if (ra === 'tengah') { const t2 = Math.min(tbh, x - 8, innerWidth - 8 - x - l); if (t2 > 0) { x -= t2; l += 2 * t2; } } else if (ra === 'kanan') { const t2 = Math.min(tbh, x - 8); if (t2 > 0) { x -= t2; l += t2; } } else l += Math.max(0, Math.min(tbh, innerWidth - 8 - x - l)); } }
    if (hampa) w = tc; const o = pudar(e) ?? (w.a < .98 ? r2(w.a) : undefined);
    // Hiasan ::before di dalam aliran mendorong tulisannya ke bawah
    let ty = k.y + (latar ? 0 : pt), tt = k.t - (latar ? 0 : pt + pb); if (ps.length && !k.putar) { const n = Math.max(1, Math.round(rr.height / (lh * fs))), tr = rr.top + scrollY - atas + rr.height / 2; tt = n * lh * fs; ty = tr - tt / 2; }
    if (latar) { const bt = rr.width + fs * 1.5; if (l < bt && !k.putar || l < k.l + 1 && l < k.t + bt) { const s = Math.max(0, bt - l); x -= ra === 'tengah' ? s / 2 : ra === 'kanan' ? s : 0; l += s; } ty -= Math.max(0, (.6 * fs - pt - pb) / 2); }
    item.push({ jenis: 'teks', isi, tag: e.tagName, tanda: e.dataset.geser, huruf: f, ukuran: r2(fs / LB), tebal: Math.min(900, Math.max(300, Math.round(+c.fontWeight / 100) * 100)), miring: c.fontStyle !== 'normal' || undefined, rata: ra, jarak: r2(Math.max(.8, lh)), renggang: c.letterSpacing === 'normal' ? undefined : r2(parseFloat(c.letterSpacing) / parseFloat(c.fontSize)) || undefined, warna: w.hex, latar, besar: c.textTransform === 'uppercase' || undefined, bayang: c.textShadow !== 'none' || undefined, garis: ts ? tc.hex : undefined, tebalgaris: ts ? r2(ts / LB) : undefined, hampa: hampa || undefined, x, l, y: ty, t: tt, y0: k.y0, y1: k.y1, putar: k.putar, pudar: o, nama });
    e.dataset.hapus = '';
    // Nama yang bersusun ke bawah dipecah jadi dua nama dan tanda "&"
    if (e.tagName === 'H1' || e.matches('.s-nama')) { const anak = [...e.childNodes].filter((n) => n.textContent.trim()); if (anak.length === 3 && /^(&|dan)$/.test(anak[1].textContent.trim())) { const rs = anak.map((n) => { const g = document.createRange(); g.selectNodeContents(n); return g.getBoundingClientRect(); }); if (rs[1].top > rs[0].top + rs[0].height * .45 && rs[2].top > rs[1].top + rs[1].height * .3) { const asli = item.pop(); const em = anak[1].nodeType === 1 ? cs(anak[1]) : c; rs.forEach((r, i) => { const q = i === 1 ? em : c, u = r2(parseFloat(q.fontSize) / LB), y = r.top + scrollY - atas; item.push({ ...asli, isi: anak[i].textContent.trim(), isian: ['nama1', undefined, 'nama2'][i], huruf: i === 1 && anak[1].nodeType === 1 ? keluarga(anak[1]) || asli.huruf : asli.huruf, ukuran: u, miring: q.fontStyle !== 'normal' || undefined, warna: i === 1 ? warna(q.color).hex : asli.warna, tebal: Math.round(+q.fontWeight / 100) * 100, jarak: r2(r.height / parseFloat(q.fontSize)), y, t: r.height, y0: y, y1: y + r.height, nama: ['Nama 1', 'Tanda &', 'Nama 2'][i] }); }); } } }
  };
  const jalan = (e) => {
    if (e.dataset?.hapus !== undefined || e.dataset?.foto !== undefined || !(e instanceof Element) || /^(STYLE|SCRIPT|AUDIO|NOSCRIPT)$/.test(e.tagName) || e.matches('.k-made,.k-nav,.sr-only')) return;
    if (e.dataset?.latar !== undefined && e.dataset.latar !== 'true' && e.matches('[data-geser^="h-"]')) return;
    if (!tampak(e) && cs(e).display !== 'contents') { const c = cs(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity <= .03) return; if (![...e.children].some((x) => tampak(x))) return; }
    const seksi = e.closest('section'), sk = seksi?.className || '', gy = seksi?.dataset.gaya;
    if (e.matches('.k-count')) return fungsi([e], 'hitung', { gaya: { besar: 'besar', kotak: 'kotak', lingkar: 'lingkar' }[gy], lentur: true });
    if (e.matches('.s-kalender')) return fungsi([e], 'bulan', { gaya: gy === 'sobek' ? 'sobek' : undefined, lentur: true });
    if (e.matches('.s-event, .k-place') && !e.parentElement.closest('.s-event')) { const semua = [...(seksi || akar).querySelectorAll('.s-event')]; return fungsi(semua.length ? semua : [e], 'acara', { gaya: gy === 'jam' ? 'jam' : gy === 'angka' ? 'tanggal' : undefined, lentur: true }); }
    if (e.matches('.k-photos')) return fungsi([e], 'galeri', { gaya: { rol: 'geser', sampul: 'geser', film: 'geser', kipas: 'tempel', tumpuk: 'tumpuk' }[gy], lentur: true });
    if (e.matches('[data-bagian=story]')) return fungsi([e], 'cerita', { gaya: { garis: 'garis', kelok: 'garis', nomor: 'nomor' }[gy], kartu: '[data-bagian=story] li', lentur: true });
    if (e.matches('.k-gifts')) return fungsi([e], 'hadiah', { lentur: true, kartu: '.k-gift' });
    if (e.matches('.k-guest')) return fungsi([e], 'tamu', { isi: undefined });
    if (e.matches('button, a.k-button')) { if (cover) return fungsi([e], 'buka', { isi: e.innerText.trim() }); if (/calendar\.google/.test(e.href || '')) return fungsi([e], 'kalender', { lentur: true }); if (/rsvp/.test(sk) || e.matches('.s-rsvp *') || /hadir|ucapan|rsvp|jawab/i.test(e.innerText)) return fungsi([e], 'rsvp'); return foto(e, 'Hiasan', 'semua'); }
    if (e.matches('.a-semat')) { const n = cs(e).backgroundImage.match(/aset\/([\w-]+)\.webp/)?.[1]; if (n) return hiasan(e, { jenis: 'aset', aset: n, gerak: gerak(e) }); }
    if (e.matches('.a-siluet')) { const n = (cs(e).webkitMaskImage || cs(e).maskImage).match(/aset\/([\w-]+)\.webp/)?.[1]; if (n) return hiasan(e, { jenis: 'aset', aset: n, warna: warna(cs(e).backgroundColor).hex, gerak: gerak(e) }); }
    if (e.tagName === 'IMG') {
      const src = new URL(e.currentSrc || e.src).pathname; const a = src.match(/aset\/([\w-]+)\.webp/); const c = cs(e);
      const polos = (n) => c.filter === 'none' && klip(c) === 'none' && c.objectFit !== 'cover';
      if (a && polos()) return hiasan(e, { jenis: 'aset', aset: a[1], gerak: gerak(e) });
      if (/groom|bride|imam/.test(src) || e.closest('.s-foto')) {
        const wd = e.closest('.s-foto') || e, k = kotak(e), rad = [c, cs(wd)].map((q) => [parseFloat(q.borderTopLeftRadius), parseFloat(q.borderBottomLeftRadius), q.borderTopLeftRadius.includes('%')]).sort((p, q) => q[0] - p[0])[0];
        const hi = rad[2] ? rad[0] >= 40 : rad[0] >= Math.min(k.l, k.t) * .42; const bentuk = klip(c) !== 'none' || klip(cs(wd)) !== 'none' ? 'kotak' : hi && (rad[2] ? rad[1] >= 40 : rad[1] >= Math.min(k.l, k.t) * .42) ? 'bulat' : hi ? 'lengkung' : 'kotak';
        const bw = parseFloat(c.borderTopWidth) || parseFloat(cs(wd).borderTopWidth) || 0, bc = bw ? warna(parseFloat(c.borderTopWidth) ? c.borderTopColor : cs(wd).borderTopColor) : { a: 0 };
        const org = e.closest('.s-person'); const ke = org ? [...document.querySelectorAll('.s-person')].indexOf(org) : -1;
        const bg = c.borderImageSource !== 'none', pd = parseFloat(c.paddingTop), pb2 = parseFloat(c.paddingBottom), kp = warna(c.backgroundColor);
        if (bg) { foto(e, 'Bingkai', 'kosong'); } else if (!org && bercat(wd) && wd !== e && !bw) foto(wd, 'Bingkai', 'sendiri');
        if (bg) { ambil(e, { jenis: 'bingkai', bentuk: 'kotak', warna: '#dfe3d6', mono: /grayscale/.test(c.filter) || undefined, isian: ke === 0 ? 'foto1' : ke === 1 ? 'foto2' : 'utama', nama: ke === 0 ? 'Foto 1' : ke === 1 ? 'Foto 2' : 'Foto utama' }); const o = item.at(-1); o.x += bw; o.y += bw; o.l -= 2 * bw; o.t -= 2 * bw; return; }
        if (!bw && pd > 2 && kp.a > .8) return ambil(e, { jenis: 'bingkai', bentuk: pb2 > pd * 1.6 ? 'polaroid' : 'kotak', warna: '#dfe3d6', garis: kp.hex, tebalgaris: pb2 > pd * 1.6 ? undefined : r2(pd / LB), bayang: c.boxShadow !== 'none' || undefined, mono: /grayscale/.test(c.filter) || undefined, isian: ke === 0 ? 'foto1' : ke === 1 ? 'foto2' : 'utama', nama: ke === 0 ? 'Foto 1' : ke === 1 ? 'Foto 2' : 'Foto utama' });
        return ambil(e, { jenis: 'bingkai', bentuk, radius: bentuk === 'kotak' && rad[0] && !rad[2] ? r2(rad[0] / LB) : undefined, warna: '#dfe3d6', garis: bc.a > .3 ? bc.hex : undefined, tebalgaris: bc.a > .3 ? r2(bw / LB) : undefined, mono: /grayscale/.test(c.filter) || undefined, isian: ke === 0 ? 'foto1' : ke === 1 ? 'foto2' : 'utama', nama: ke === 0 ? 'Foto 1' : ke === 1 ? 'Foto 2' : 'Foto utama', y50: c.objectPosition });
      }
      if (/^\/images\/[\w/-]{1,80}\.webp$/.test(src) && polos()) return hiasan(e, { jenis: 'gambar', src, gerak: gerak(e), nama: 'Gambar' });
      return foto(e, 'Gambar', 'semua');
    }
    if (e.matches('.s-inisial')) { const c = cs(e), org = e.closest('.s-person'), ke = [...document.querySelectorAll('.s-person')].indexOf(org), k = kotak(e), rd = parseFloat(c.borderTopLeftRadius), pc = c.borderTopLeftRadius.includes('%'); const hi = pc ? rd >= 40 : rd >= Math.min(k.l, k.t) * .42, lo = pc ? parseFloat(c.borderBottomLeftRadius) >= 40 : parseFloat(c.borderBottomLeftRadius) >= Math.min(k.l, k.t) * .42; const bw = parseFloat(c.borderTopWidth); const bg = warna(c.backgroundColor); return ambil(e, { jenis: 'bingkai', bentuk: hi && lo ? 'bulat' : hi ? 'lengkung' : 'kotak', warna: bg.a > .5 ? bg.hex : (() => { const q = c.backgroundImage.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8}|oklch\([^)]*\))/i); return q ? warna(q[1]).hex : '#dfe3d6'; })(), garis: bw ? warna(c.borderTopColor).hex : warna(c.color).hex, tebalgaris: bw ? r2(bw / LB) : 0, isian: ke === 1 ? 'foto2' : 'foto1', nama: ke === 1 ? 'Foto 2' : 'Foto 1' }); }
    if (/^(canvas|svg|video)$/i.test(e.tagName)) return foto(e, 'Gambar', 'semua');
    if (klip(cs(e)) !== 'none' && e.querySelector('img, .a-siluet') && !e.querySelector('.s-foto, button, .k-guest') && !e.innerText?.trim() && !e.matches('section')) return foto(e, 'Panel', 'semua');
    if (e.dataset.geser === 'tanggal-besar') { const an = [...e.children].filter((q) => !q.matches('.sr-only')); if (an.length === 2) { an.forEach((q, i) => { q.dataset.geser = 'angka' + i; teks(q); const o = item.at(-1); o.isian = ['angkahari', 'angkabulan'][i]; o.rata = 'kiri'; }); e.querySelectorAll('.sr-only').forEach((q) => { q.dataset.hapus = ''; }); return; } }
    if (daunTeks(e)) return teks(e);
    const penuh = e === akar || e.matches('section, .s-gerak, .tema-main, [data-latar]') || cs(e).display === 'contents';
    const hias = e.matches('[data-geser^="h-"], .a-sudut > *, [aria-hidden=true]') && !e.innerText?.trim();
    if (!penuh) {
      const p = bercat(e), ps = [bercat(e, '::before'), bercat(e, '::after')].filter(Boolean);
      // Hiasan gambar CSS: kalau tidak berisi aset, difoto utuh
      if (hias && !e.querySelector('img, .a-siluet') && (p || ps.length || [...e.querySelectorAll('*')].some((q) => bercat(q) || bercat(q, '::before') || bercat(q, '::after') || /svg|canvas/i.test(q.tagName)))) return foto(e, 'Hiasan', 'semua');
      if (p || ps.length) {
        const r = e.getBoundingClientRect(); const c = cs(e);
        if (p && !ps.length && !p.im && !p.sh && klip(c) === 'none' && (p.br === 0 || p.br === 4) && warna(c.backgroundColor).a > .95 | (p && !p.g && p.br === 4 && !ps.length && !p.im && !p.sh && c.borderTopStyle === 'solid')) { const rd = parseFloat(c.borderTopLeftRadius); ambil(e, { jenis: 'bentuk', bentuk: c.borderTopLeftRadius.includes('%') && rd >= 50 ? 'bulat' : 'kotak', radius: Math.min(50, r2(rd / LB)) || undefined, warna: p.g ? warna(c.backgroundColor).hex : undefined, garis: p.br ? warna(c.borderTopColor).hex : undefined, tebalgaris: p.br ? r2(parseFloat(c.borderTopWidth) / LB) : undefined, nama: 'Kartu' }, false); e.dataset.sendiri = ''; }
        else if (r.width > 4) { if (!p && ps.length === 1 && bercat(e, '::after') && cs(e, '::after').position === 'absolute') { for (const q of [...e.children]) jalan(q); foto(e, 'Lapisan', 'sendiri'); return; } foto(e, 'Kartu', 'sendiri'); }
      }
    }
    for (const a of [...e.children]) jalan(a);
  };
  if (!cover) for (const q of akar.querySelectorAll('.s-kapan')) void q;
  jalan(akar);
  return { batas: batas.map((b) => ({ ...b, y0: r2(b.y0), y1: r2(b.y1) })), item, atas };
}
