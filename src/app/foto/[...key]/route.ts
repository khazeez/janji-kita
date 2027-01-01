import { pemilikBerkas } from '@/lib/foto';
import { IMAGE_TYPES, readFile } from '@/lib/r2';

/** Foto undangan dari penyimpanan. Nama berkasnya selalu baru, jadi boleh lama di cache. */
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join('/');
  if (!pemilikBerkas(key)) return new Response('Foto tidak ditemukan', { status: 404 });
  try {
    const file = await readFile(key);
    const type = file.headers.get('content-type') || '';
    // Berkas selain foto tidak boleh tampil di domain aplikasi, karena bisa berisi skrip
    if (file.status === 404 || (file.ok && !IMAGE_TYPES.includes(type))) {
      await file.body?.cancel();
      return new Response('Foto tidak ditemukan', { status: 404 });
    }
    if (!file.ok) throw new Error(`R2 ${file.status}`);
    return new Response(file.body, {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=2592000, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    console.error('Error loading photo:', error);
    return new Response('Foto gagal dimuat', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
