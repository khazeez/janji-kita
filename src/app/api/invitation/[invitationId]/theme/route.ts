import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessOwner, fail, toText } from '@/lib/guests';
import { isTier, PACKAGES, themePackage, tierRank } from '@/lib/packages';

/** Mengganti tema. Isi undangan tidak berubah. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ invitationId: string }> }) {
  const { invitationId } = await params;
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;
  const productId = toText((await req.json().catch(() => null))?.productId, 36);
  if (!productId) return fail('Pilih temanya dulu.', 400);

  const admin = getAdminClient();
  const [next, invitation] = await Promise.all([
    admin.from('PRODUCT').select('PRODUCT_ID,TIER').eq('PRODUCT_ID', productId)
      .eq('IS_ACTIVE', true).eq('IS_DELETED', false).maybeSingle(),
    admin.from('INVITATION').select('INVITATION_STATUS,PACKAGE_TIER').eq('INVITATION_ID', invitationId).single(),
  ]);
  if (next.error || invitation.error) {
    console.error('Error loading theme:', next.error || invitation.error);
    return fail('Tema gagal diganti. Coba lagi.', 500);
  }
  if (!next.data) return fail('Tema tidak ditemukan. Pilih tema lain.', 400);

  // Undangan yang sudah dibayar tidak boleh memakai tema di atas kelasnya
  if (invitation.data.INVITATION_STATUS !== 'draft') {
    const paid = PACKAGES[isTier(invitation.data.PACKAGE_TIER) ? invitation.data.PACKAGE_TIER : 'gold'];
    const needed = themePackage(next.data.TIER);
    if (tierRank(needed.tier) > tierRank(paid.tier)) {
      return fail(`Tema ini masuk kelas ${needed.name}. Naik kelas dulu dari halaman Undangan saya, cukup bayar selisihnya.`, 409);
    }
  }
  const { error } = await admin.from('INVITATION')
    .update({ PRODUCT_ID: productId, UPDATED_AT: new Date().toISOString() }).eq('INVITATION_ID', invitationId);
  if (error) {
    console.error('Error changing theme:', error);
    return fail('Tema gagal diganti. Coba lagi.', 500);
  }
  return NextResponse.json({ success: true });
}
