import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail, toText } from '@/lib/guests';
import { akunMasuk, bacaHak, siapkanAkun } from '@/lib/hak';
import { formatPrice } from '@/lib/price';
import { SITE_URL } from '@/lib/site';
import { createPayment, PaymentError } from '@/lib/sumopod';
import { bolehPakai } from '@/lib/tingkat';

interface Tagihan { KIND: 'template' | 'credit' | 'renewal'; PRODUCT_ID?: string; ITEM_ID?: string; INVITATION_ID?: string; QUANTITY?: number; harga: number }
class Ditolak extends Error {
  constructor(pesan: string, public status: number) { super(pesan); }
}

/** Yang dibeli dan harganya, selalu dari database */
async function susunTagihan(userId: string, jenis: unknown, id: string): Promise<Tagihan> {
  const admin = getAdminClient();
  if (jenis === 'template') {
    const { data, error } = await admin.from('PRODUCT').select('PRODUCT_ID, TIER, PROMO_PRICE_NO_PHOTO').eq('PRODUCT_ID', id).eq('IS_ACTIVE', true).eq('IS_DELETED', false).maybeSingle();
    if (error) throw error;
    if (!data) throw new Ditolak('Template tidak ditemukan.', 404);
    if (bolehPakai({ productId: id, tier: data.TIER }, await bacaHak(userId))) throw new Ditolak('Template ini sudah bisa kamu pakai.', 409);
    return { KIND: 'template', PRODUCT_ID: id, harga: Number(data.PROMO_PRICE_NO_PHOTO) };
  }
  const barang = async (kolom: string, nilai: string) => {
    const { data, error } = await admin.from('SHOP_ITEM').select('ITEM_ID, QUANTITY, PRICE').eq(kolom, nilai).eq('KIND', jenis === 'kredit' ? 'credit' : 'renewal')
      .eq('IS_ACTIVE', true).not('PRICE', 'is', null).limit(1).maybeSingle();
    if (error) throw error;
    if (!data) throw new Ditolak('Ini belum dijual.', 404);
    return { ITEM_ID: data.ITEM_ID as string, QUANTITY: data.QUANTITY as number, harga: Number(data.PRICE) };
  };
  if (jenis === 'kredit') return { KIND: 'credit', ...(await barang('ITEM_ID', id)) };
  if (jenis === 'perpanjang') {
    const { data, error } = await admin.from('INVITATION').select('INVITATION_ID, PRODUCT_ID, INVITATION_STATUS, EXPIRED_AT').eq('INVITATION_ID', id).eq('USER_ID', userId).eq('IS_DELETED', false).maybeSingle();
    if (error) throw error;
    if (!data) throw new Ditolak('Undangan tidak ditemukan.', 404);
    if (data.INVITATION_STATUS === 'draft') throw new Ditolak('Undangan ini belum aktif.', 409);
    if (!data.EXPIRED_AT) throw new Ditolak('Undangan ini aktif selamanya, tidak perlu diperpanjang.', 409);
    return { KIND: 'renewal', INVITATION_ID: id, PRODUCT_ID: data.PRODUCT_ID, ...(await barang('KIND', 'renewal')) };
  }
  throw new Ditolak('Pilih yang mau dibeli dulu.', 400);
}

/** Membuat halaman bayar Sumopod untuk template, kredit, atau perpanjangan; atau membuka lagi yang masih berlaku */
export async function POST(req: NextRequest) {
  const user = await akunMasuk();
  if (!user) return fail('Sesi login habis. Silakan login ulang.', 401);
  const body = await req.json().catch(() => null);
  const transaksi = () => getAdminClient().from('TRANSACTIONS');
  const now = () => new Date().toISOString();
  let transactionId: string | undefined;
  try {
    await siapkanAkun(user);
    const { harga, ...barang } = await susunTagihan(user.id, body?.jenis, toText(body?.id, 60));
    if (!(harga > 0)) return fail('Ini belum dijual.', 404);
    // Harga di layar bisa sudah kedaluwarsa: jangan menagih lebih dari yang dilihat pengguna
    if (typeof body.amount === 'number' && body.amount !== harga) return fail(`Harganya sekarang ${formatPrice(harga)}. Muat ulang halaman ini, lalu coba lagi.`, 409);

    const sama = Object.entries({ USER_ID: user.id, ...barang });
    const terbuka = await sama.reduce((q, [k, v]) => q.eq(k, v), transaksi().select('TRANSACTION_ID, FINAL_AMOUNT, PAYMENT_PROOF_URL, EXPIRED_AT').eq('PAYMENT_STATUS', 'PENDING'));
    if (terbuka.error) throw terbuka.error;
    const berlaku = terbuka.data.find((t) => t.PAYMENT_PROOF_URL && Number(t.FINAL_AMOUNT) === harga && new Date(t.EXPIRED_AT).getTime() > Date.now() + 60000);
    if (berlaku) return NextResponse.json({ url: berlaku.PAYMENT_PROOF_URL });

    const orderId = `JK-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`;
    const dibuat = await transaksi().insert({
      USER_ID: user.id, ...barang, ORIGINAL_AMOUNT: harga, DISCOUNT_AMOUNT: 0, FINAL_AMOUNT: harga, GATEWAY_ORDER_ID: orderId, PAYMENT_STATUS: 'INITIATED',
    }).select('TRANSACTION_ID').single();
    if (dibuat.error) throw dibuat.error;
    transactionId = dibuat.data.TRANSACTION_ID;

    const origin = req.headers.get('origin') || SITE_URL;
    const payment = await createPayment({ orderId, amount: harga, successUrl: `${origin}/dashboard/transaction?bayar=${orderId}`, cancelUrl: `${origin}/dashboard/transaction` });
    // Link bayar disimpan di PAYMENT_PROOF_URL; EXPIRED_AT = batas waktu link
    const saved = await transaksi().update({
      PAYMENT_STATUS: 'PENDING', GATEWAY_TRANSACTION_ID: payment.payment_id, PAYMENT_PROOF_URL: payment.payment_link_url, EXPIRED_AT: payment.expires_at, UPDATED_AT: now(),
    }).eq('TRANSACTION_ID', transactionId).eq('PAYMENT_STATUS', 'INITIATED');
    if (saved.error) throw saved.error;
    return NextResponse.json({ url: payment.payment_link_url });
  } catch (err) {
    if (err instanceof Ditolak) return fail(err.message, err.status);
    console.error('Error creating payment:', err);
    if (transactionId) await transaksi().update({ PAYMENT_STATUS: 'FAILED', UPDATED_AT: now() }).eq('TRANSACTION_ID', transactionId).eq('PAYMENT_STATUS', 'INITIATED');
    return fail(`Halaman pembayaran belum bisa dibuka. Silakan coba lagi. (Kode: ${err instanceof PaymentError ? err.code : 'lain'})`, 502);
  }
}
