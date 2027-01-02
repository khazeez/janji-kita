// Mencatat hiasan dan animasi bawaan template yang di atas tingkatnya. Template yang tidak ikut dirakit ulang tetap memakai catatan lamanya.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const BERKAS = new URL('../../src/lib/templat/bawaan.ts', import.meta.url);
const o = Object.fromEntries([...readFileSync(BERKAS, 'utf8').matchAll(/^ {2}'?([\w-]+)'?: \[(.*)\],$/gm)].map((m) => [m[1], m[2].split(', ').map((s) => s.slice(1, -1))]));
for (const f of readdirSync('.').filter((n) => /^ekstra-.*json$/.test(n))) {
  const isi = JSON.parse(readFileSync(f, 'utf8')).sort();
  if (isi.length) o[f.slice(7, -5)] = isi; else delete o[f.slice(7, -5)];
}
writeFileSync(BERKAS, `export const kodeTemplat = (nama: string) => nama.toLowerCase().replace(/ /g, '-');

/** Hiasan dan animasi di atas tingkat templatenya yang memang sudah ada di template itu. Ditulis oleh scripts/templat. */
export const BAWAAN_TEMPLAT: Record<string, readonly string[]> = {
${Object.entries(o).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `  ${k.includes('-') ? `'${k}'` : k}: [${v.map((x) => `'${x}'`).join(', ')}],`).join('\n')}
};
`);
