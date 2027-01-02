import { NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail } from '@/lib/guests';
import { akunMasuk, bacaHak, siapkanAkun } from '@/lib/hak';
import { transformKeys } from '@/lib/utils';

/** Template, tingkat aset, saldo, riwayat kredit, dan yang sedang dijual */
export async function GET() {
  const user = await akunMasuk();
  if (!user) return fail('Sesi login habis. Silakan login ulang.', 401);
  try {
    await siapkanAkun(user);
    const admin = getAdminClient();
    const [hak, riwayat, toko] = await Promise.all([
      bacaHak(user.id),
      admin.from('CREDIT_LEDGER').select('ENTRY_ID, DELTA, SOURCE, REASON, INVITATION_ID, CREATED_AT').eq('USER_ID', user.id).order('CREATED_AT', { ascending: false }).limit(100),
      admin.from('SHOP_ITEM').select('ITEM_ID, KIND, QUANTITY, PRICE').eq('IS_ACTIVE', true).not('PRICE', 'is', null).order('QUANTITY'),
    ]);
    if (riwayat.error || toko.error) throw new Error((riwayat.error || toko.error)!.message);
    return NextResponse.json({ data: { ...hak, riwayat: transformKeys(riwayat.data), toko: transformKeys(toko.data) } });
  } catch (error) {
    console.error('Error loading account:', error);
    return fail('Data akun gagal dimuat.', 500);
  }
}
