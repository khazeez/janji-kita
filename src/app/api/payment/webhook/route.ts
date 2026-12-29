import { NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail } from '@/lib/guests';
import { activeTier, isTier, PACKAGES, themePackage, tierRank } from '@/lib/packages';
import { verifyWebhook } from '@/lib/sumopod';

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
    .from('TRANSACTIONS').select('TRANSACTION_ID, INVITATION_ID, PRODUCT_ID, PACKAGE_TIER, PAYMENT_STATUS')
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
    const [invitation, products] = await Promise.all([
      admin.from('INVITATION').select('INVITATION_STATUS, EXPIRED_AT, PACKAGE_TIER, PRODUCT_ID').eq('INVITATION_ID', trx.INVITATION_ID).single(),
      admin.from('PRODUCT').select('PRODUCT_ID, TIER'),
    ]);
    if (invitation.error || products.error) {
      console.error('Error loading invitation to activate:', invitation.error || products.error);
      return fail('Undangan gagal dibaca', 500);
    }
    const themeTier = (id: string) => themePackage(products.data.find((p) => p.PRODUCT_ID === id)?.TIER).tier;
    const current = activeTier({
      invitationStatus: invitation.data.INVITATION_STATUS, expiredAt: invitation.data.EXPIRED_AT, packageTier: invitation.data.PACKAGE_TIER,
    });
    const best = (...tiers: (typeof current)[]) => tiers.filter(isTier).sort((a, b) => tierRank(b) - tierRank(a))[0];
    // Tagihan sebelum ada kelas: semua tema waktu itu satu harga
    const bought = best(isTier(trx.PACKAGE_TIER) ? trx.PACKAGE_TIER : best('gold', themeTier(trx.PRODUCT_ID)), current);
    const { activeMonths } = PACKAGES[bought];
    let expiresAt: string | null = null;
    if (activeMonths) {
      const end = new Date(now);
      end.setMonth(end.getMonth() + activeMonths);
      expiresAt = current ? invitation.data.EXPIRED_AT : end.toISOString();
    }
    // Tema sempat diganti ke kelas yang lebih mahal setelah tagihan dibuat: kembali ke tema yang ditagih
    const isThemeCovered = tierRank(themeTier(invitation.data.PRODUCT_ID)) <= tierRank(bought);
    // Undangan dulu: kalau gagal, transaksi belum PAID dan kiriman ulang mencoba lagi
    const published = await admin.from('INVITATION').update({
      INVITATION_STATUS: 'published',
      PACKAGE_TIER: bought,
      ...(isThemeCovered ? {} : { PRODUCT_ID: trx.PRODUCT_ID }),
      ...(current ? {} : { PUBLISHED_AT: now.toISOString() }),
      EXPIRED_AT: expiresAt,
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
