import { expect, it } from 'vitest';
import { alamatFoto, berkasDikenal, fotoSendiri, kunciFoto, kunciMedia, pemilikBerkas } from '@/lib/foto';

const key = 'invitations/22222222-2222-4222-8222-222222222222/latar/bg-1-abc.webp';

it('alamat foto bolak-balik dan menolak berkas di luar undangan', () => {
  expect(kunciFoto(alamatFoto(key))).toBe(key);
  expect(kunciFoto(`https://penyimpanan.contoh/${key}`)).toBe(key);
  for (const bad of ['/foto/rahasia.env', `/foto/../${key}`, `/foto/${key}/../x.webp`, '/foto/', 'batik']) expect(kunciFoto(bad)).toBeNull();
  expect(fotoSendiri(alamatFoto(key))).toBe(true);
  expect(fotoSendiri('batik')).toBe(false);
});

it('foto pustaka akun dikenali tanpa pemilik undangan', () => {
  const media = kunciMedia('22222222-2222-4222-8222-222222222222');
  expect(kunciFoto(alamatFoto(media))).toBe(media);
  expect(pemilikBerkas(media)).toBeUndefined();
  for (const bad of ['media/x.webp', `${media}/y.webp`, `media/../${media}`]) expect(berkasDikenal(bad)).toBe(false);
});
