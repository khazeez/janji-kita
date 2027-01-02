// Foto pengguna ditampilkan lewat domain aplikasi, bukan alamat r2.dev: sebagian operator (misalnya Indosat) memblokir r2.dev
const AWALAN = '/foto/';
const ID = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}';
const KUNCI = new RegExp(`^invitations/(${ID})/[\\w-]{1,40}/[\\w-]{1,100}\\.[a-z0-9]{2,5}$`, 'i');
const KUNCI_MEDIA = new RegExp(`^media/${ID}\\.webp$`, 'i');

/** Id undangan pemilik berkas, atau undefined kalau alamat berkasnya tidak dikenal */
export const pemilikBerkas = (key: unknown) => (typeof key === 'string' ? key.match(KUNCI)?.[1] : undefined);

/** Foto di pustaka akun, tidak terikat pada satu undangan */
export const kunciMedia = (id: string) => `media/${id}.webp`;
export const berkasDikenal = (key: string) => !!pemilikBerkas(key) || KUNCI_MEDIA.test(key);

export const alamatFoto = (key: string) => AWALAN + key;

/** Kebalikan dari `alamatFoto`; alamat penuh ke penyimpanan juga dikenali */
export function kunciFoto(url: string) {
  const key = url.startsWith(AWALAN) ? url.slice(AWALAN.length) : url.replace(/^https:\/\/[^/]+\//, '');
  return berkasDikenal(key) ? key : null;
}

/** Foto unggahan pengguna, bukan nama latar bawaan */
export const fotoSendiri = (g?: string): g is string => !!g && (g.startsWith(AWALAN) || g.startsWith('https://'));
