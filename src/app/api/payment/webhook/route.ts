import { NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail } from '@/lib/guests';
import { verifyWebhook } from '@/lib/sumopod';

const ACTIVE_MONTHS = 6;

/**
 * Satu-satunya tempat undangan menjadi aktif. Sumopod tidak punya API cek status,
 * jadi kegagalan di sini dibalas 500 supaya kirimannya bisa diulang dari dashboard Sumopod.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(req.headers, raw)) return fail('Tanda tangan tidak cocok', 401);

  const { event_type: event, data } = JSON.parse(raw);
  if (event === 'payment.test') return NextResponse.json({ ok: true });

  const admin = getAdminClient();
  const { data: trx, error } = await admin
    .from('TRANSACTIONS').select('TRANSACTION_ID, INVITATION_ID, PAYMENT_STATUS')
    .eq('GATEWAY_ORDER_ID', String(data?.order_id)).maybeSingle();
  if (error) {
    console.error('Error loading transaction:', error);
    return fail('Transaksi gagal dibaca', 500);
  }
  if (!trx) return fail('Transaksi tidak ditemukan', 404);

  const now = new Date();
  const update = (changes: object) =>
    admin.from('TRANSACTIONS').update({ ...changes, UPDATED_AT: now.toISOString() }).eq('TRANSACTION_ID', trx.TRANSACTION_ID);

  if (event === 'payment.completed') {
    if (trx.PAYMENT_STATUS === 'PAID') return NextResponse.json({ ok: true }); // kiriman ulang
    const expiresAt = new Date(now);
    expiresAt.setMonth(expiresAt.getMonth() + ACTIVE_MONTHS);
    // Undangan dulu: kalau gagal, transaksi belum PAID dan kiriman ulang mencoba lagi
    const published = await admin.from('INVITATION').update({
      INVITATION_STATUS: 'published',
      PUBLISHED_AT: now.toISOString(),
      EXPIRED_AT: expiresAt.toISOString(),
      UPDATED_AT: now.toISOString(),
    }).eq('INVITATION_ID', trx.INVITATION_ID);
    const paid = published.error ? published : await update({
      PAYMENT_STATUS: 'PAID',
      PAYMENT_METHOD: String(data.payment_method || 'QRIS').toUpperCase(),
      GATEWAY_TRANSACTION_ID: data.payment_id,
      PAID_AT: data.paid_at || now.toISOString(),
      EXPIRED_AT: null,
    });
    if (paid.error) {
      console.error('Error activating invitation:', paid.error);
      return fail('Pembayaran gagal dicatat', 500);
    }
  } else if ((event === 'payment.failed' || event === 'payment.expired') && ['INITIATED', 'PENDING'].includes(trx.PAYMENT_STATUS)) {
    const closed = await update({ PAYMENT_STATUS: event === 'payment.failed' ? 'FAILED' : 'EXPIRED' });
    if (closed.error) return fail('Status gagal dicatat', 500);
  }
  return NextResponse.json({ ok: true });
}
