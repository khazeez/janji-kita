import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { pemilikBerkas } from '@/lib/foto';
import { denyUnlessEditor, fail } from '@/lib/guests';

export const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export async function readFile(key: string) {
  const url = await getSignedUrl(r2, new GetObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: key }), { expiresIn: 60 });
  return fetch(url, { signal: AbortSignal.timeout(10000) });
}

/** Berkas hanya boleh disentuh oleh pemilik atau editor undangan yang namanya ada di alamat berkas itu */
export async function denyUnlessOwnFile(key: unknown) {
  const id = pemilikBerkas(key);
  return id ? denyUnlessEditor(id) : fail('Alamat berkas tidak valid.', 400);
}
