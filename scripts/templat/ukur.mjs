// node ukur.mjs Nama...: tinggi sebenarnya tiap blok di kanvas, supaya latarnya difoto dengan ruang yang sama
import { buka, tunggu } from './layar.mjs'; import { writeFileSync } from 'fs';
const l = await buka({ lebar: 375, tinggi: 750, hp: true, skala: 1 });
for (const n of process.argv.slice(2)) try { const H = {};
  for (const [v, a] of [['nikah', 'wedding'], ['lain', 'birthday']]) { await l.pergi(`http://localhost:3100/contoh/${encodeURIComponent(n)}?acara=${a}&to=Nama%20Tamu`); await l.sampai('!!document.querySelector(".tema-kanvas .k-button")'); await l.js('document.fonts.ready.then(()=>1)'); await l.js('document.querySelector(".tema-cover .k-button").click()'); await l.sampai('document.querySelector(".tema").dataset.phase==="open"', 9000); await tunggu(500);
    H[v] = await l.js(`(()=>{const u=innerWidth/100,q={hitung:'.k-count',acara:'.kv-acara',bulan:'.kv-bulan',galeri:'.k-photos',cerita:'.kv-cerita',hadiah:'.k-gifts'};const r={};for(const [f,s] of Object.entries(q)){const e=document.querySelector('.tema-main '+s)?.closest('.kv-fungsi');if(e)r[f]=Math.round(e.offsetHeight/u*100)/100}return r})()`); }
  writeFileSync(`tinggi-${n.toLowerCase().replace(/ /g, '-')}.json`, JSON.stringify(H)); console.log(n, JSON.stringify(H.nikah)); } catch (e) { console.log('GAGAL ukur', n, e.message.slice(0, 200)); }
await l.tutup();
