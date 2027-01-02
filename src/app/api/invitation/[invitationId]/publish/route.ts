import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessOwner, fail } from '@/lib/guests';
import { akunMasuk, siapkanAkun } from '@/lib/hak';
import { invitationState } from '@/lib/invitationState';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { PACKAGES } from '@/lib/packages';
import { getUntukTerbit } from '@/models/invitationDetail';

type Params = { params: Promise<{ invitationId: string }> };
const MASALAH: Record<string, [string, number]> = {
  not_found: ['Undangan tidak ditemukan', 404],
  already_published: ['Undangan ini sudah pernah diaktifkan. Kalau masa aktifnya habis, perpanjang dari halaman Undangan aktif.', 409],
  template_locked: ['Template ini belum kamu miliki. Beli dulu, lalu aktifkan lagi. Desainmu tetap tersimpan.', 403],
  no_credit: ['Kreditmu tidak cukup. Desainmu tetap tersimpan.', 402],
};

/** Menerbitkan undangan baru dengan satu kredit */
export async function POST(req: NextRequest, { params }: Params) {
  const { invitationId } = await params;
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;
  const user = (await akunMasuk())!;
  const sumber = (await req.json().catch(() => null))?.sumber === 'berbayar' ? 'paid' : 'free';
  const admin = getAdminClient();
  try {
    await siapkanAkun(user);
    const undangan = await getUntukTerbit(invitationId);
    if (!undangan) return fail('Undangan tidak ditemukan', 404);
    const batas = sumber === 'free' ? PACKAGES.silver.maxGuests : null;
    if (batas) {
      const tamu = await admin.from('INVITATION_GUEST').select('GUEST_ID', { count: 'exact', head: true }).eq('INVITATION_ID', invitationId).eq('IS_WALK_IN', false);
      if (tamu.error) throw new Error(tamu.error.message);
      if ((tamu.count ?? 0) > batas) return fail(`Kredit gratis untuk sampai ${batas} tamu, dan daftar tamumu lebih dari itu. Pakai kredit berbayar atau kurangi tamunya.`, 409);
    }
    const { data, error } = await admin.rpc('publish_invitation', {
      p_user: user.id, p_invitation: invitationId, p_source: sumber, p_months: KEBIJAKAN.bulanTerbit, p_snapshot: undangan.isi,
    });
    if (error) throw new Error(error.message);
    if (data !== 'ok') return fail(...(MASALAH[data] || ['Undangan gagal diaktifkan. Kreditmu tidak terpakai.', 500]));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error publishing invitation:', error);
    return fail('Undangan gagal diaktifkan. Kreditmu tidak terpakai. Coba lagi.', 500);
  }
}

/** Menampilkan perubahan terbaru ke tamu. Tidak memakai kredit. */
export async function PUT(_req: NextRequest, { params }: Params) {
  const { invitationId } = await params;
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;
  try {
    const undangan = await getUntukTerbit(invitationId);
    if (!undangan || invitationState(undangan.data) === 'draft') return fail('Undangan ini belum aktif.', 409);
    // Undangan lama tanpa salinan selalu menampilkan isi terkini
    if (!undangan.punyaSalinan) return NextResponse.json({ success: true });
    const { error } = await getAdminClient().from('INVITATION_DOCUMENT').update({ PUBLISHED: undangan.isi }).eq('INVITATION_ID', invitationId);
    if (error) throw new Error(error.message);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating publication:', error);
    return fail('Perubahan gagal ditampilkan ke tamu. Coba lagi.', 500);
  }
}
