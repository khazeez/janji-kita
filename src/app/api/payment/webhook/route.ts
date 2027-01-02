import { NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail } from '@/lib/guests';
import { isTier } from '@/lib/packages';
import { verifyWebhook } from '@/lib/sumopod';

/**
 * Satu-satunya tempat pembelian dicatat lunas. Sumopod tidak punya API cek status,
 * jadi kegagalan di sini dibalas 500 supaya kirimannya bisa diulang dari dashboard Sumopod.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(req.headers, raw)) return fail('Tanda tangan tidak cocok', 401);

  const { event_type: event, data } = JSON.parse(raw);
  if (event === 'payment.test') return NextResponse.json({ ok: true });

  const admin = getAdminClient();
  const { data: trx, error } = await admin
    .from('TRANSACTIONS').select('TRANSACTION_ID, USER_ID, INVITATION_ID, PRODUCT_ID, PACKAGE_TIER, PAYMENT_STATUS, KIND')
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
    const metode = String(data.payment_method || 'QRIS').toUpperCase();
    if (trx.KIND !== 'package') {
      // Lisensi, kredit, atau perpanjangannya dicatat bersama status lunas: semuanya berhasil, atau tidak sama sekali
      const beli = await admin.rpc('settle_purchase', { p_transaction: trx.TRANSACTION_ID, p_method: metode, p_payment_id: String(data.payment_id ?? ''), p_paid_at: data.paid_at || now.toISOString() });
      if (beli.error || beli.data !== 'ok') {
        console.error('Error settling purchase:', beli.error || beli.data);
        return fail('Pembayaran gagal dicatat', 500);
      }
      return NextResponse.json({ ok: true });
    }

    // Tagihan dari masa paket yang dibayar setelah perpindahan: haknya tetap seperti waktu dibeli
    const invitation = await admin.from('INVITATION').select('PUBLISHED_AT, PRODUCT_ID').eq('INVITATION_ID', trx.INVITATION_ID).single();
    if (invitation.error) {
      console.error('Error loading invitation to activate:', invitation.error);
      return fail('Undangan gagal dibaca', 500);
    }
    const kelas = isTier(trx.PACKAGE_TIER) ? trx.PACKAGE_TIER : 'gold';
    const habis = new Date(now);
    habis.setMonth(habis.getMonth() + 12);
    // Transaksinya ditandai lunas paling akhir: kalau ada yang gagal, kiriman ulang mencoba lagi
    const lisensi = await admin.from('TEMPLATE_LICENSE').upsert(
      [...new Set([trx.PRODUCT_ID, invitation.data.PRODUCT_ID])].map((id) => ({ USER_ID: trx.USER_ID, PRODUCT_ID: id, LICENSE_TYPE: 'personal', SOURCE: 'legacy', TRANSACTION_ID: trx.TRANSACTION_ID })),
      { onConflict: 'USER_ID,PRODUCT_ID,LICENSE_TYPE', ignoreDuplicates: true });
    const published = lisensi.error ? lisensi : await admin.from('INVITATION').update({
      INVITATION_STATUS: 'published', PACKAGE_TIER: kelas, PUBLISHED_AT: invitation.data.PUBLISHED_AT || now.toISOString(),
      EXPIRED_AT: kelas === 'platinum' ? null : habis.toISOString(), UPDATED_AT: now.toISOString(),
    }).eq('INVITATION_ID', trx.INVITATION_ID);
    const paid = published.error ? published : await update({
      PAYMENT_STATUS: 'PAID', PAYMENT_METHOD: metode, GATEWAY_TRANSACTION_ID: data.payment_id, PAID_AT: data.paid_at || now.toISOString(), EXPIRED_AT: null,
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
