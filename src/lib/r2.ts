import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { pemilikBerkas } from '@/lib/foto';
import { denyUnlessEditor, fail } from '@/lib/guests';
import { getAdminClient } from '@/lib/supabase/admin';

const r2 = new S3Client({
  region: 'auto',
  // R2_ENDPOINT hanya diisi mode uji
  endpoint: process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  forcePathStyle: !!process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE = 10 * 1024 * 1024;

/** Alasan sebuah foto ditolak, atau null kalau boleh diunggah */
export function masalahFoto(type: unknown, size: unknown) {
  if (!IMAGE_TYPES.includes(type as string)) return 'Berkas harus berupa foto.';
  return Number.isInteger(size) && Number(size) > 0 && Number(size) <= MAX_SIZE ? null : 'Ukuran foto maksimal 10 MB.';
}

/** Izin mengunggah selama satu menit. Ukuran dan jenisnya ikut ditandatangani, jadi berkas yang lebih besar dari yang dilaporkan ditolak penyimpanan. */
export const izinUnggah = (key: string, type: string, size: number) => getSignedUrl(
  r2, new PutObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: key, ContentType: type, ContentLength: size }),
  { expiresIn: 60, signableHeaders: new Set(['host', 'content-type', 'content-length']) }
);

export async function readFile(key: string) {
  const url = await getSignedUrl(r2, new GetObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: key }), { expiresIn: 60 });
  return fetch(url, { signal: AbortSignal.timeout(10000) });
}

/** Menghapus berkas, kecuali masih dipakai desain lain. Hasilnya: benar-benar terhapus atau tidak. */
export async function hapusBerkas(key: string) {
  const { data: dipakai, error } = await getAdminClient().rpc('media_in_use', { p_key: key });
  if (error) throw new Error(error.message);
  if (dipakai) return false;
  await r2.send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: key }));
  return true;
}

/** Berkas hanya boleh disentuh oleh pemilik atau editor undangan yang namanya ada di alamat berkas itu */
export async function denyUnlessOwnFile(key: unknown) {
  const id = pemilikBerkas(key);
  return id ? denyUnlessEditor(id) : fail('Alamat berkas tidak valid.', 400);
}
