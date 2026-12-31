import { S3Client } from '@aws-sdk/client-s3';
import { denyUnlessEditor, fail } from '@/lib/guests';

export const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

/** Berkas hanya boleh disentuh oleh pemilik atau editor undangan yang namanya ada di alamat berkas itu */
export async function denyUnlessOwnFile(key: unknown) {
  const id = typeof key === 'string' && key.match(
    /^invitations\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\/[\w-]{1,40}\/[\w-]{1,100}\.[a-z0-9]{2,5}$/i
  )?.[1];
  return id ? denyUnlessEditor(id) : fail('Alamat berkas tidak valid.', 400);
}
