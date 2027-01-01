// node scripts/sampul-kecil.mjs  → membuat versi kecil semua sampul tema. Jalankan lagi setiap menambah atau mengganti sampul.
import { mkdirSync, readdirSync } from 'node:fs';
import sharp from 'sharp';

const [FROM, TO] = ['public/images/tema', 'public/images/tema-kecil'];
mkdirSync(TO, { recursive: true });
await Promise.all(readdirSync(FROM).filter((f) => f.endsWith('.webp')).map((f) =>
  sharp(`${FROM}/${f}`).resize({ width: 360 }).webp({ quality: 74, effort: 6 }).toFile(`${TO}/${f}`)));
