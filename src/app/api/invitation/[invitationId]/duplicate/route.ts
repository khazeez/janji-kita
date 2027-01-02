import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessOwner, fail } from '@/lib/guests';
import { KEBIJAKAN } from '@/lib/kebijakan';

type Baris = Record<string, unknown>;
const tanpa = (row: Baris, ...kolom: string[]) => Object.fromEntries(Object.entries(row).filter(([k]) => !['CREATED_AT', 'UPDATED_AT', 'DELETED_AT', ...kolom].includes(k)));

/** Menyalin desain dan isinya menjadi draf baru. Tamu, ucapan, dan planner tidak ikut. Tidak memakai kredit. */
export async function POST(_req: NextRequest, { params }: { params: Promise<{ invitationId: string }> }) {
  const { invitationId } = await params;
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;
  const admin = getAdminClient();
  const dari = (tabel: string, kolom = '*') => admin.from(tabel).select(kolom).eq('INVITATION_ID', invitationId);
  let baru = '';
  try {
    const [asal, data, acara, hadiah, dokumen] = await Promise.all([
      dari('INVITATION').single(), dari('INVITATION_DATA_USER').maybeSingle(), dari('INVITATION_EVENT'),
      dari('INVITATION_GIFT', '*, INVITATION_GIFT_BANK!INVITATION_GIFT_BANK_GIFT_ID_fkey(ACCOUNT, OWNER), INVITATION_GIFT_WALLET!INVITATION_GIFT_WALLET_GIFT_ID_fkey(ADDRESS, OWNER)').maybeSingle(),
      dari('INVITATION_DOCUMENT', 'DRAFT').maybeSingle(),
    ]);
    const gagal = [asal, data, acara, hadiah, dokumen].find((r) => r.error);
    if (gagal) throw gagal.error;
    const u = asal.data as unknown as Baris;
    const jumlah = await admin.from('INVITATION').select('INVITATION_ID', { count: 'exact', head: true }).eq('USER_ID', u.USER_ID).eq('IS_DELETED', false);
    if (jumlah.error) throw jumlah.error;
    if ((jumlah.count ?? 0) >= KEBIJAKAN.maksDesain) return fail(`Desainmu sudah ${KEBIJAKAN.maksDesain}. Hapus yang tidak dipakai dulu.`, 409);

    const acak = crypto.randomUUID().slice(0, 6);
    const dibuat = await admin.from('INVITATION').insert({
      USER_ID: u.USER_ID, PRODUCT_ID: u.PRODUCT_ID, EVENT_CATEGORY: u.EVENT_CATEGORY, EVENT_TITLE: u.EVENT_TITLE, INVITATION_STATUS: 'draft',
      INVITATION_URL: `${String(u.INVITATION_URL).slice(0, 50).replace(/-$/, '')}-${acak}`,
      PROJECT_NAME: u.PROJECT_NAME ? `${String(u.PROJECT_NAME).slice(0, 70)} (salinan)` : null,
    }).select('INVITATION_ID').single();
    if (dibuat.error) throw dibuat.error;
    baru = dibuat.data.INVITATION_ID;

    // Susunan tema menyebut id acara, jadi ikut diganti ke acara salinannya
    let layout = JSON.stringify((data.data as Baris | null)?.LAYOUT ?? null);
    const acaraBaru = (acara.data as unknown as Baris[]).map((e) => {
      const id = crypto.randomUUID();
      layout = layout.replaceAll(String(e.EVENT_ID), id);
      return { ...tanpa(e), EVENT_ID: id, INVITATION_ID: baru };
    });
    const g = hadiah.data as unknown as (Baris & { INVITATION_GIFT_BANK: Baris[]; INVITATION_GIFT_WALLET: Baris[] }) | null;
    const giftId = crypto.randomUUID();
    const isi = [
      data.data && admin.from('INVITATION_DATA_USER').insert({ ...tanpa(data.data as unknown as Baris, 'DATA_ID'), LAYOUT: JSON.parse(layout), INVITATION_ID: baru }),
      acaraBaru.length && admin.from('INVITATION_EVENT').insert(acaraBaru),
      dokumen.data && admin.from('INVITATION_DOCUMENT').insert({ INVITATION_ID: baru, DRAFT: (dokumen.data as unknown as Baris).DRAFT }),
      admin.from('INVITATION_GIFT').insert({ GIFT_ID: giftId, INVITATION_ID: baru, ADDRESS: g?.ADDRESS ?? '' }),
    ].filter((q) => !!q);
    const hasil = await Promise.all(isi);
    const rekening = await Promise.all([
      g?.INVITATION_GIFT_BANK.length && admin.from('INVITATION_GIFT_BANK').insert(g.INVITATION_GIFT_BANK.map((b) => ({ ...b, GIFT_ID: giftId }))),
      g?.INVITATION_GIFT_WALLET.length && admin.from('INVITATION_GIFT_WALLET').insert(g.INVITATION_GIFT_WALLET.map((w) => ({ ...w, GIFT_ID: giftId }))),
    ].filter((q) => !!q));
    const rusak = [...hasil, ...rekening].find((r) => r.error);
    if (rusak) throw rusak.error;
    return NextResponse.json({ invitationId: baru });
  } catch (error) {
    console.error('Error duplicating design:', error);
    // Jangan tinggalkan salinan setengah jadi; tabel lain ikut terhapus (ON DELETE CASCADE)
    if (baru) await admin.from('INVITATION').delete().eq('INVITATION_ID', baru);
    return fail('Desain gagal disalin. Coba lagi.', 500);
  }
}
