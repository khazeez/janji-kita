import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail } from '@/lib/guests';
import { activeTier, isTier, PACKAGES, themePackage, tierRank } from '@/lib/packages';
import { formatPrice } from '@/lib/price';
import { SITE_URL } from '@/lib/site';
import { createPayment, PaymentError } from '@/lib/sumopod';
import { getDataInvitationUserById } from '@/models/invitationDetail';
import { createTransaction } from '@/models/transactions';

/** Membuat halaman bayar Sumopod untuk satu kelas, atau membuka lagi yang masih berlaku. Undangan aktif cukup membayar selisihnya. */
export async function POST(req: NextRequest) {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return fail('Sesi login habis. Silakan login ulang.', 401);

  const body = await req.json().catch(() => null);
  const invitationId = body?.invitationId;
  const invitation = typeof invitationId === 'string' ? await getDataInvitationUserById(invitationId) : null;
  if (!invitation || invitation.userId !== user.id) return fail('Undangan tidak ditemukan', 404);
  const themeClass = themePackage(invitation.product.tier);
  const requested: unknown = body.tier;
  const chosen = isTier(requested) ? PACKAGES[requested] : themeClass;
  const current = activeTier(invitation);
  if (current && tierRank(chosen.tier) <= tierRank(current)) return fail(`Undangan ini sudah aktif di kelas ${PACKAGES[current].name}.`, 409);
  if (tierRank(chosen.tier) < tierRank(themeClass.tier)) {
    return fail(`Tema ${invitation.product.productName} masuk kelas ${themeClass.name}. Pilih kelas itu atau ganti temanya.`, 409);
  }
  if (chosen.maxGuests) {
    const guests = await getAdminClient().from('INVITATION_GUEST').select('GUEST_ID').eq('INVITATION_ID', invitationId).eq('IS_WALK_IN', false).limit(chosen.maxGuests + 1);
    if (guests.error) {
      console.error('Error counting guests:', guests.error);
      return fail('Pembayaran gagal dibuka. Silakan coba lagi.', 500);
    }
    if (guests.data.length > chosen.maxGuests) return fail(`Kelas ${chosen.name} untuk ${chosen.maxGuests} tamu. Daftar tamumu lebih dari itu.`, 409);
  }

  const amount = chosen.price - (current ? PACKAGES[current].price : 0);
  // Harga di layar bisa sudah kedaluwarsa: jangan menagih lebih dari yang dilihat pengguna
  if (typeof body.amount === 'number' && body.amount !== amount) return fail(`Harganya sekarang ${formatPrice(amount)}. Muat ulang halaman ini, lalu coba lagi.`, 409);

  const transactions = () => getAdminClient().from('TRANSACTIONS');
  const { data: open, error } = await transactions()
    .select('TRANSACTION_ID, FINAL_AMOUNT, PACKAGE_TIER, PAYMENT_STATUS, PAYMENT_PROOF_URL, EXPIRED_AT')
    .eq('INVITATION_ID', invitationId)
    .in('PAYMENT_STATUS', ['INITIATED', 'PENDING']);
  if (error) {
    console.error('Error loading open transactions:', error);
    return fail('Pembayaran gagal dibuka. Silakan coba lagi.', 500);
  }
  const reusable = open.find((trx) =>
    trx.PAYMENT_STATUS === 'PENDING' && trx.PAYMENT_PROOF_URL && trx.PACKAGE_TIER === chosen.tier && Number(trx.FINAL_AMOUNT) === amount &&
    new Date(trx.EXPIRED_AT).getTime() > Date.now() + 60000);
  if (reusable) return NextResponse.json({ url: reusable.PAYMENT_PROOF_URL });

  const now = () => new Date().toISOString();
  if (open.length) {
    await transactions().update({ PAYMENT_STATUS: 'EXPIRED', UPDATED_AT: now() })
      .eq('INVITATION_ID', invitationId).in('PAYMENT_STATUS', ['INITIATED', 'PENDING']);
  }

  const orderId = `INV-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
  let transactionId: string | undefined;
  try {
    const trx = await createTransaction({
      trx: {
        userId: user.id,
        invitationId,
        productId: invitation.product.productId,
        originalAmount: amount,
        discountAmount: 0,
        finalAmount: amount,
        gatewayOrderId: orderId,
        packageTier: chosen.tier,
      },
    });
    transactionId = trx.TRANSACTION_ID;
    const origin = req.headers.get('origin') || SITE_URL;
    const payment = await createPayment({
      orderId,
      amount,
      successUrl: `${origin}/dashboard/transaction?bayar=${orderId}`,
      cancelUrl: `${origin}/dashboard/transaction`,
    });
    // Link bayar disimpan di PAYMENT_PROOF_URL; EXPIRED_AT = batas waktu link
    const saved = await transactions().update({
      PAYMENT_STATUS: 'PENDING',
      GATEWAY_TRANSACTION_ID: payment.payment_id,
      PAYMENT_PROOF_URL: payment.payment_link_url,
      EXPIRED_AT: payment.expires_at,
      UPDATED_AT: now(),
    }).eq('TRANSACTION_ID', transactionId).eq('PAYMENT_STATUS', 'INITIATED');
    if (saved.error) throw saved.error;
    return NextResponse.json({ url: payment.payment_link_url });
  } catch (err) {
    console.error('Error creating payment:', err);
    if (transactionId) {
      await transactions().update({ PAYMENT_STATUS: 'FAILED', UPDATED_AT: now() }).eq('TRANSACTION_ID', transactionId);
    }
    const code = err instanceof PaymentError ? err.code : 'lain';
    return fail(`Halaman pembayaran belum bisa dibuka. Silakan coba lagi. (Kode: ${code})`, 502);
  }
}
