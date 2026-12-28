import { toast } from 'sonner';

/** Memanggil API aplikasi; pesan kesalahannya sudah siap ditampilkan */
export async function requestJson<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(result.error || 'Terjadi kesalahan. Silakan coba lagi.');
  return result;
}

export const showError = (error: unknown) =>
  toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan');
