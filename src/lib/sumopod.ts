import { createHmac, timingSafeEqual } from 'node:crypto';

// https://docs.sumopod.com/api/managed-payment
// Sandbox dan live memakai server dan API key yang berbeda.
const isLive = () => process.env.NEXT_PUBLIC_IS_PRODUCTION === 'true';
const apiUrl = () =>
  process.env.SUMOPOD_API_URL ||
  (isLive() ? 'https://api-pay.sumopod.com' : 'https://api-pay-sandbox.sumopod.com');

/** Spasi atau tanda kutip yang ikut tertempel di pengaturan server diabaikan */
const readKey = (value?: string) => value?.trim().replace(/^(['"])(.*)\1$/, '$2').trim();

interface CreatePayment {
  orderId: string;
  amount: number;
  successUrl: string;
  cancelUrl: string;
}

export interface SumopodPayment {
  payment_id: string;
  payment_link_url: string;
  expires_at: string;
}

/** `code` ditampilkan ke pengguna supaya penyebabnya bisa dilacak: uji/live, lalu status balasan Sumopod atau "kunci" */
export class PaymentError extends Error {
  code: string;
  constructor(reason: string | number, message: string) {
    super(message);
    this.code = `${isLive() ? 'live' : 'uji'}-${reason}`;
  }
}

export async function createPayment({ orderId, amount, successUrl, cancelUrl }: CreatePayment): Promise<SumopodPayment> {
  const key = readKey(process.env.SUMOPOD_API_KEY);
  if (!key) throw new PaymentError('kunci', 'SUMOPOD_API_KEY belum diisi');
  const res = await fetch(`${apiUrl()}/api/v1/payments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': key },
    body: JSON.stringify({
      order_id: orderId,
      amount,
      currency: 'IDR',
      payment_method_type_code: 'QRIS', // wajib kalau akun Sumopod punya lebih dari satu metode aktif
      expires_in_hours: 24,
      success_return_url: successUrl,
      cancel_return_url: cancelUrl,
    }),
    signal: AbortSignal.timeout(15000),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.payment_link_url) {
    // Bukan JSON = ditolak penjaga jaringan di depan Sumopod (Cloudflare), bukan oleh Sumopod sendiri
    throw new PaymentError(body ? res.status : `${res.status}-jaringan`, `Sumopod ${res.status}: ${body?.error || body?.message || 'balasan tidak dikenal'}`);
  }
  return body;
}

/** Tanda tangan Svix: HMAC-SHA256 dari "id.timestamp.isi mentah", kuncinya base64 setelah "whsec_" */
export function verifyWebhook(headers: Headers, rawBody: string) {
  const secret = readKey(process.env.SUMOPOD_WEBHOOK_SECRET);
  const id = headers.get('svix-id');
  const timestamp = headers.get('svix-timestamp');
  const signatures = headers.get('svix-signature');
  if (!secret || !id || !timestamp || !signatures) return false;
  // Kiriman lama tidak diterima, supaya webhook yang disadap tidak bisa dikirim ulang
  if (!(Math.abs(Date.now() / 1000 - Number(timestamp)) < 300)) return false;

  const expected = createHmac('sha256', Buffer.from(secret.replace(/^whsec_/, ''), 'base64'))
    .update(`${id}.${timestamp}.${rawBody}`)
    .digest();
  // Bisa lebih dari satu selama 24 jam setelah secret diganti
  return signatures.split(' ').some((entry) => {
    const [version, value] = entry.split(',');
    const given = Buffer.from(value || '', 'base64');
    return version === 'v1' && given.length === expected.length && timingSafeEqual(given, expected);
  });
}
