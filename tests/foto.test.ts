import { expect, it } from 'vitest';
import { alamatFoto, fotoSendiri, kunciFoto } from '@/lib/foto';

const key = 'invitations/22222222-2222-4222-8222-222222222222/latar/bg-1-abc.webp';

it('alamat foto bolak-balik dan menolak berkas di luar undangan', () => {
  expect(kunciFoto(alamatFoto(key))).toBe(key);
  expect(kunciFoto(`https://penyimpanan.contoh/${key}`)).toBe(key);
  for (const bad of ['/foto/rahasia.env', `/foto/../${key}`, `/foto/${key}/../x.webp`, '/foto/', 'batik']) expect(kunciFoto(bad)).toBeNull();
  expect(fotoSendiri(alamatFoto(key))).toBe(true);
  expect(fotoSendiri('batik')).toBe(false);
});
