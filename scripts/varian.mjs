// node scripts/varian.mjs → menulis src/theme/<tema>/varian.css: salinan semua warna CSS tema dengan warna variannya.
// Jalankan lagi setiap CSS tema asalnya berubah. Nama, susunan, dan geraknya ada di src/theme/varian.ts.
import { readFileSync, writeFileSync } from 'node:fs';
import postcss from 'postcss';

const hsl = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)], d = max - min, l = (max + min) / 2;
  const h = !d ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
};
const hex = (h, s, l) => '#' + [0, 8, 4].map((n) => {
  const k = (n + h / 30) % 12;
  return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
}).join('');
/** Ganti semua rona di antara a dan b (boleh melewati 360) */
const rona = (a, b, ke, s = 1, l = 1) => (w) => {
  const [h, sat, lum] = hsl(w);
  const masuk = a <= b ? h >= a && h <= b : h >= a || h <= b;
  return masuk && sat > .12 ? hex(typeof ke === 'function' ? ke(h) : ke, Math.min(1, sat * s), Math.min(1, lum * l)) : w;
};

/** [tema, kode, kamus warna, pengganti untuk warna yang tidak ada di kamus, CSS tambahan] */
const VARIAN = [
  ['coretan', 'kapur', {
    '#22408f': '#f5f2e6', '#fdfdfb': '#24362f', '#e9edf5': '#24362f', '#ef8f95': '#f5f2e640', '#c9d8ee': '#f5f2e612', '#ffe75e': '#c9962e99', '#d8434e': '#ff9d8c', '#b32f3a': '#ffb7a6',
  }, null, `
--on-accent: #24362f; --tekstur: url(/images/aset/tekstur-goni-terang.webp); --tekstur-kuat: .55;
& h1::after { background-image: none; }
& :is(.s-person img, .s-photo img, .k-photos li) { box-shadow: 0 5px 14px #0008; }
& .k-photos li, & .s-foto > img { background: #f5f2e6; }
& .s-inisial { background: #f2cf63; color: #24362f; }
& .s-hero-text p { background: none; padding-left: 0; color: #f2cf63; }
& :is(h1, .s-nama) { text-shadow: 0 0 1px #f5f2e680; }`],
  ['beludru', 'zamrud', { '#e58c86': '#e3bf72', '#f0b3a4': '#e3bf72', '#a3213f': '#1f7a55' }, rona(320, 22, 160, .72, 1.02), `
--angka: #e3bf72;
& [data-geser*='sejoli'] .a-siluet { background: #04140f !important; }`],
  ['aurora', 'malam', {
    '#0f2f38': '#eef4ff', '#dcebee': '#0c1030', '#ff8a66': '#8a3ffc', '#2fa3b4': '#0fb58c', '#ffd15c': '#2f6bff',
  }, null, `
--line: #ffffff40; --on-accent: #0c1030; --kartu: linear-gradient(150deg, #2a3270, #171d4a); --tekstur: url(/images/aset/tekstur-linen-terang.webp);
& .au-glass { background: linear-gradient(150deg, #1b2152e6, #0c1030bf); border-color: #ffffff3d; color: #eef4ff; box-shadow: 0 14px 36px #0006; }
& .k-photos li { border-color: #ffffff38; }
& .s-count { background: linear-gradient(140deg, #3a2a8c, #14507a); color: #fff; --angka: #6ff0c4; }
& .au-bola { --c: #7a5cff !important; }
& .a-sudut:nth-of-type(odd) .au-bola { --c: #12c99b !important; }
& .s-inisial { color: #fff; }`],
  ['poster', 'merah', { '#ffcf0a': '#ff5a3d', '#131313': '#17154f', '#fff': '#fff1dc' }, null, `
& .s-story li { color: #fff1dc; } .s-story li { color: #fff1dc; }
& [data-gaya='jam'] .s-event + .s-event { border-top: 0; }
& :is(.s-person, .s-photo, .k-photos) img { filter: grayscale(1) contrast(1.1) sepia(.35) hue-rotate(190deg) saturate(1.5); }`],
  ['origami', 'malam', {
    '#23403f': '#f6ecd8', '#f4eee3': '#16213f', '#23605e': '#f4c361', '#fff': '#24345f', '#f9ddd2': '#1f2e58', '#b6dcd5': '#33498a', '#f2bd5b': '#e2603f', '#ecdcc6': '#1b2950', '#dcece6': '#1b2950',
    '#ffe9c4': '#3a4f92', '#8cc4bd': '#4a63ad', '#c9523f': '#f4c361', '#b03f2d': '#f4c361', '#1b4e4c': '#0f1730', '#ffe0a3': '#ef8a63', '#efb5a6': '#293c72', '#fbeee0': '#1b2950', '#ecd6bf': '#16213f',
  }, null, `
--on-accent: #16213f; --line: #f4c36166; --tekstur: url(/images/aset/tekstur-linen-terang.webp); --lembar: #f6ecd8; --lembar-angka: #e2603f;
& .s-count { background: linear-gradient(115deg, #e2603f 55%, #c94d30 55.2%); color: #fff; --kotak: #16213f; --kotak-tulisan: #f6ecd8; }
& .s-events { --kartu: linear-gradient(225deg, #e2603f 0 26px, #24345f 26.5px); }`],
  ['islami', 'zamrud', { '#23566f': '#0f5b45', '#223a4e': '#17392e', '#b4513a': '#a06d1c', '#a4472f': '#8a5c12', '#fbf6ea': '#f3f5e9', '#f6ecda': '#e2eddb', '#3d7f8f': '#1f8364' }, null, `
& .s-events { background: #0f5b45; color: #f3f5e9; --accent: #f0cf83; --on-accent: #0f4535; --line: #f0cf8366; --tekstur: url(/images/aset/tekstur-linen-terang.webp); }
& .s-events :is(h2, h3) { color: #f0cf83; }
& .s-open { background: #e2eddb; }`],
  ['katolik', 'putih', { '#8c1c33': '#5c7150', '#23253f': '#35402f', '#5a5789': '#b9c6a8', '#2c2d58': '#7f9270', '#181a35': '#5c7150', '#e2dcee': '#dfe7d4', '#f4d58a': '#f5e3ae', '#5b568f': '#9fb08f' }, null, `
& .ka-malam .s-cover { text-shadow: 0 1px 12px #2c382799; }
& .s-tabur { --besar: 44px; }
& .s-count { --angka: #f5e3ae; }`],
  ['bali', 'senja', {
    '#4c6b3c': '#c4506f', '#24402b': '#4b2350', '#8f4125': '#87305c', '#b8603a': '#b0527c', '#ffe7b0': '#ffd0b5', '#f9b27c': '#ee7f93', '#e98a5c': '#8a4a8f', '#ffc98a': '#f28a8c', '#ffdca4': '#ffc7a0',
    '#f8f1e1': '#fdf0ea', '#3b7076': '#5b4a8c', '#234f55': '#3a2a66', '#6d1530': '#4b2350', '#b3202a': '#c4506f',
  }, null, '& .s-closing { color: #fff; }'],
  ['jawa', 'gadung', { '#f7ebd3': '#f3f5e4', '#3a1f10': '#16321f', '#7a3d10': '#1f5c3a', '#8a4a1c': '#1f5c3a', '#351a0c': '#123020', '#fffaf0': '#fbfdf2' }, (w) => {
    const [h, s, l] = hsl(w);
    return (h < 32 || h > 345) && l < .36 && s > .15 ? hex(152, Math.min(1, s * .8), l * 1.05) : w;
  }, `
& .s-events { background: linear-gradient(#1f5c3acc, #1f5c3acc), url('/images/jawa/batik-kawung.webp') 50% 0 / 120px; }`],
  ['gulungan', 'indigo', {
    '#5c6b3f': '#2b3f6b', '#55633a': '#26375e', '#64734a': '#33497a', '#b52a18': '#2b4a94', '#9c2413': '#2b4a94', '#8d2415': '#1f356b', '#1d1a16': '#18223f', '#f7efdc': '#f4f2ea', '#f3e9d2': '#eceadf',
    '#efe2c6': '#dfe4ee', '#e9a58c': '#f0b9c0', '#f3d3b0': '#c9d5ea', '#fff8ea': '#fff',
  }, null, '& [data-gaya] .s-event { --angka: #a9bdf0; }'],
  ['shinobi', 'fajar', {
    '#15173a': '#ffe8d3', '#f6ead0': '#3d1428', '#23265a': '#ffd0ae', '#0f1130': '#ffdcc2', '#2a2c5e': '#ff9f7d', '#5a5d9c': '#c98a78', '#fbf0d2': '#ec4a34', '#ecd7a6': '#c62a2c', '#f3e3bd': '#3d1428', '#ffb23e': '#b3291f', '#b01f27': '#ffb23e',
  }, null, `
--tekstur: url(/images/aset/tekstur-goni.webp); --angka: #c62a2c; --kotak: #ffe8d3; --kotak-tulisan: #3d1428;
& :is(.s-story, .s-count) { --tekstur: url(/images/aset/tekstur-goni-terang.webp); }
& .s-open { color: #fff; }
& .s-cover .k-guest { color: #3d1428; }`],
  ['gold/elegan/glasses', 'putih', { '#fff': '#22313a', '#1b262d': '#fff', '#4a636b': '#e9eef0', '#51474a': '#efe6e0' }, null, `
--line: #22313a38;
& .gl-latar::after { background: linear-gradient(#ffffff40, #ffffffd9); }
& :is(.gl-kaca, section:not(.s-hero, .s-quote, .s-count)) { background: linear-gradient(115deg, #fff6 0 22%, transparent 22.3% 30%, #fff4 30.3% 36%, transparent 36.3%) padding-box, linear-gradient(#ffffffc9, #ffffffc9) padding-box, linear-gradient(150deg, #fff, #ffffff66 28% 72%, #fff) border-box; box-shadow: 0 12px 34px #22313a24; }
& section .k-button { background: #22313a; color: #fff; }
& section.s-hero, & :is(.s-quote, .s-count) { text-shadow: 0 0 16px #fff, 0 0 4px #ffffffb0; }
& .gl-segel { border-color: #22313a66; outline-color: #22313a2e; background: linear-gradient(125deg, #fff 0 30%, #ffffff80 30.5% 58%, #ffffffd0 58.5%); }
& .s-inisial { background: linear-gradient(140deg, #fff, #d9e2e6); }
& section:not(.s-hero, .s-quote, .s-count)::after { background: linear-gradient(100deg, transparent, #fff, transparent); }`],
  ['minang', 'hitam', { '#8e1420': '#17110f', '#17100e': '#9a1522', '#2a1712': '#7d101b', '#2a0f0a': '#17110f' }, null, `
--on-accent: #17110f; --pita: #9a1522; --pita-tulisan: #fff;
& .s-count { --angka: #9a1522; }
& .mi-songket, & .mi-ukiran { border-color: #17110f; }`],
  ['hindu', 'merak', { '#4a0f2c': '#06343a', '#f48a1f': '#d9992b', '#ffe2a6': '#cfeade', '#fff4d9': '#f6f6e4' }, rona(300, 350, 182, .85, .92), "& [data-geser*='sejoli'] .a-siluet { background: #05282d !important; }"],
  ['petualangan', 'senja', {}, rona(205, 250, (h) => h + 72, .82, 1.12), ''],
];

const WARNA = /^(color|(-webkit-)?background.*|border(-(top|right|bottom|left|block|inline))?(-color)?|outline|box-shadow|text-shadow|-webkit-text-stroke|--tekstur)$/;
const aman = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const [tema, kode, kamus, lain, tambah] of VARIAN) {
  const dir = `src/theme/${tema}`, nama = tema.split('/').pop();
  const akar = `.tema-${nama}[data-varian='${kode}']`;
  const ganti = (v) => v.replace(/(#|%23)([0-9a-f]{6}|[0-9a-f]{3})([0-9a-f]{2})?\b/gi, (utuh, awal, warna, alfa = '') => {
    const penuh = `#${warna.toLowerCase()}`;
    const enam = warna.length === 3 ? `#${[...warna.toLowerCase()].map((c) => c + c).join('')}` : penuh;
    const baru = kamus[penuh] || kamus[enam] || (lain ? lain(enam) : enam);
    if (baru === enam) return utuh;
    return awal + baru.slice(1) + (baru.length === 7 ? alfa : '');
  });
  const sel = (s) => {
    if (s.includes(`.tema-${nama}`)) return s.replace(new RegExp(`\\.tema-${aman(nama)}(?![\\w-])`), () => akar);
    if (/^\[data-phase/.test(s)) return akar + s;
    return `${akar} ${s}`;
  };
  const keluar = [];
  postcss.parse(readFileSync(`${dir}/${nama}.css`, 'utf8')).walkRules((r) => {
    if (r.parent.type === 'atrule' && /keyframes/.test(r.parent.name)) return;
    // Warna yang tidak berubah ikut disalin, supaya urutan menangnya sama seperti di CSS asalnya
    const berwarna = (d) => d.type === 'decl' && (ganti(d.value) !== d.value || WARNA.test(d.prop));
    const isi = r.nodes.filter(berwarna).map((d) => `${d.prop}: ${ganti(d.value)}${d.important ? ' !important' : ''}`);
    if (isi.length) keluar.push(`${r.selectors.map(sel).join(', ')} { ${isi.join('; ')}; }`);
  });
  const baris = tambah.trim().split('\n').filter((b) => b && !/\{ \}$/.test(b));
  const variabel = baris.filter((b) => b.startsWith('--')).join(' ');
  if (variabel) keluar.push(`${akar} { ${variabel} }`);
  keluar.push(...baris.filter((b) => b.startsWith('&')).map((b) => b.replaceAll('& ', `${akar} `)));
  writeFileSync(`${dir}/varian.css`, `/* Dibuat scripts/varian.mjs, jangan diubah di sini */\n${keluar.join('\n')}\n`);
  console.log(nama, kode, keluar.length);
}
