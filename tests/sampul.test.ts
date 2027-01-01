import { readdirSync } from 'node:fs';
import { expect, it } from 'vitest';

it('setiap sampul tema punya versi kecil (jalankan scripts/sampul-kecil.mjs)', () => {
  expect(readdirSync('public/images/tema-kecil').sort()).toEqual(readdirSync('public/images/tema').sort());
});
