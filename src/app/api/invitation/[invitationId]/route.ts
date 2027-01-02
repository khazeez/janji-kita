import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessEditor, denyUnlessOwner, fail, toText } from '@/lib/guests';
import { namaAset, tingkatAset } from '@/lib/asetHiasan';
import { asetDokumen, bacaDokumen } from '@/lib/dokumen';
import { hakDesain } from '@/lib/hak';
import { invitationState } from '@/lib/invitationState';
import { NAMA_TINGKAT, terbuka } from '@/lib/tingkat';
import { convertKeysToSnakeCase } from '@/lib/toSnackCase';
import { getUntukTerbit } from '@/models/invitationDetail';

/** Error yang pesannya boleh dibaca pengguna */
class InputError extends Error {}
/** Desainnya sudah berubah sejak dibuka di tab ini */
class ConflictError extends Error {}

const TEXT_COLUMNS = {
  groomFullName: 'GROOM_FULL_NAME', groomNickName: 'GROOM_NICK_NAME', groomParentName: 'GROOM_PARENT_NAME',
  groomInstagram: 'GROOM_INSTAGRAM', groomPhotoUrl: 'GROOM_PHOTO_URL',
  brideFullName: 'BRIDE_FULL_NAME', brideNickName: 'BRIDE_NICK_NAME', brideParentName: 'BRIDE_PARENT_NAME',
  brideInstagram: 'BRIDE_INSTAGRAM', bridePhotoUrl: 'BRIDE_PHOTO_URL',
};

function toUrl(value: unknown) {
  const text = toText(value, 1000);
  if (!text) return '';
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {}
  throw new InputError('Link Google Maps belum benar.');
}

const toIso = (value: unknown) => {
  const date = new Date(String(value));
  if (!value || Number.isNaN(date.getTime())) throw new InputError('Tanggal atau jam acara belum benar.');
  return date.toISOString();
};

function check(result: { error: unknown }) {
  if (result.error) throw result.error;
}

type Json = Record<string, unknown>;

/** Aset di atas tingkat pemiliknya ditolak, kecuali yang sudah ada di desain itu sebelumnya */
async function periksaAset(invitationId: string, dipakai: Set<string>) {
  const berbayar = [...dipakai].filter((a) => tingkatAset(a) !== 'bronze');
  if (!berbayar.length) return;
  const { tingkat, bawaan } = await hakDesain(invitationId);
  const terkunci = berbayar.filter((a) => !terbuka(tingkatAset(a), tingkat) && !bawaan.includes(a));
  if (!terkunci.length) return;
  const lama = await getAdminClient().from('INVITATION_DOCUMENT').select('DRAFT').eq('INVITATION_ID', invitationId).maybeSingle();
  const sudah = asetDokumen(bacaDokumen(lama.data?.DRAFT));
  const baru = terkunci.find((a) => !sudah.has(a));
  if (baru) throw new InputError(`${namaAset(baru)} terbuka kalau kamu punya satu template ${NAMA_TINGKAT[tingkatAset(baru)]}. Hapus dulu supaya desainnya bisa disimpan.`);
}

/** Undangan aktif yang tamunya masih melihat isi terkini: tampilannya dibekukan dulu, jadi perubahan di kanvas baru tampil setelah Perbarui */
async function bekukan(invitationId: string) {
  const undangan = await getUntukTerbit(invitationId);
  if (!undangan || undangan.punyaSalinan || invitationState(undangan.data) === 'draft') return;
  const table = () => getAdminClient().from('INVITATION_DOCUMENT');
  // Hanya mengisi yang kosong; tab lain bisa saja lebih dulu
  const ada = await table().update({ PUBLISHED: undangan.isi }).eq('INVITATION_ID', invitationId).is('PUBLISHED', null).select('INVITATION_ID');
  check(ada);
  if (ada.data?.length) return;
  const baru = await table().insert({ INVITATION_ID: invitationId, DRAFT: null, PUBLISHED: undangan.isi });
  if (baru.error && baru.error.code !== '23505') throw baru.error;
}

/** Desain kanvas. Ditolak kalau sudah disimpan dari tempat lain sejak `revisi`. */
async function saveDokumen(invitationId: string, input: unknown, revisi: unknown) {
  const dokumen = bacaDokumen(input);
  await periksaAset(invitationId, asetDokumen(dokumen));
  const table = () => getAdminClient().from('INVITATION_DOCUMENT');
  const now = await table().select('REVISION, DRAFT').eq('INVITATION_ID', invitationId).maybeSingle();
  check(now);
  if (!now.data) {
    const baru = await table().insert({ INVITATION_ID: invitationId, DRAFT: dokumen }).select('REVISION').single();
    if (baru.error?.code === '23505') throw new ConflictError();
    check(baru);
    return baru.data!.REVISION as number;
  }
  // Belum ada desain kanvasnya sama sekali, jadi tidak ada yang tertimpa
  const pertama = revisi === null && !now.data.DRAFT;
  if (revisi !== undefined && !pertama && revisi !== now.data.REVISION) {
    // Simpanan sebelumnya sampai, tapi balasannya hilang di jalan
    if (JSON.stringify(bacaDokumen(now.data.DRAFT)) === JSON.stringify(dokumen)) return now.data.REVISION as number;
    throw new ConflictError();
  }
  const saved = await table().update({ DRAFT: dokumen, REVISION: now.data.REVISION + 1, UPDATED_AT: new Date().toISOString() })
    .eq('INVITATION_ID', invitationId).eq('REVISION', now.data.REVISION).select('REVISION');
  check(saved);
  if (!saved.data?.length) throw new ConflictError();
  return saved.data[0].REVISION as number;
}

async function saveDataUser(invitationId: string, isWedding: boolean, input: Json) {
  // Yang dikirim hanya kolom yang berubah
  if (isWedding && [input.groomNickName, input.brideNickName].some((name) => name !== undefined && !toText(name, 100))) {
    throw new InputError('Nama panggilan kedua mempelai wajib diisi.');
  }
  const row: Json = { UPDATED_AT: new Date().toISOString() };
  for (const [key, column] of Object.entries(TEXT_COLUMNS)) {
    if (input[key] !== undefined) row[column] = toText(input[key], 1000);
  }
  if (Array.isArray(input.galleryPhotos)) {
    row.GALLERY_PHOTOS = input.galleryPhotos.filter((p) => typeof p === 'string' && p).slice(0, 30);
  }
  if (Array.isArray(input.loveStory)) {
    row.LOVE_STORY = (input.loveStory as Json[]).slice(0, 8).map((m) => ({
      id: toText(m?.id, 60), title: toText(m?.title, 60), date: toText(m?.date, 40), description: toText(m?.description, 300),
    }));
  }
  check(await getAdminClient().from('INVITATION_DATA_USER').update(row).eq('INVITATION_ID', invitationId));
}

async function saveEvents(invitationId: string, input: Json[]) {
  if (input.length === 0) throw new InputError('Undangan butuh minimal satu acara.');
  if (input.length > 10) throw new InputError('Maksimal 10 acara dalam satu undangan.');
  const rows = input.map((e) => {
    const start = toIso(e.startTime);
    const end = e.endTime ? toIso(e.endTime) : start;
    if (end < start) throw new InputError('Jam selesai harus setelah jam mulai.');
    return {
      EVENT_ID: String(e.eventId),
      EVENT_TYPE: ['AKAD', 'RESEPSI'].includes(String(e.eventType)) ? e.eventType : 'OTHER',
      EVENT_NAME: toText(e.eventName, 100) || null,
      LOCATION: toText(e.location, 200),
      LOCATION_DETAIL: toText(e.locationDetail, 500),
      MAPS_URL: toUrl(e.mapsUrl),
      START_TIME: start,
      END_TIME: end,
      UPDATED_AT: new Date().toISOString(),
    };
  });

  const table = () => getAdminClient().from('INVITATION_EVENT');
  const current = await table().select('EVENT_ID').eq('INVITATION_ID', invitationId);
  check(current);
  const existing = new Set((current.data || []).map((e) => e.EVENT_ID));
  for (const { EVENT_ID, ...row } of rows) {
    // ID milik undangan lain tidak bisa ditimpa: UPDATE dibatasi undangan ini, INSERT ditolak primary key
    check(existing.has(EVENT_ID)
      ? await table().update(row).eq('EVENT_ID', EVENT_ID).eq('INVITATION_ID', invitationId)
      : await table().insert({ EVENT_ID, INVITATION_ID: invitationId, ...row }));
    existing.delete(EVENT_ID);
  }
  for (const id of existing) check(await table().delete().eq('EVENT_ID', id).eq('INVITATION_ID', invitationId));
}

async function saveGift(invitationId: string, input: Json) {
  const admin = getAdminClient();
  let gift = await admin.from('INVITATION_GIFT').select('GIFT_ID').eq('INVITATION_ID', invitationId).maybeSingle();
  check(gift);
  if (!gift.data) {
    gift = await admin.from('INVITATION_GIFT').insert({ INVITATION_ID: invitationId, ADDRESS: '' }).select('GIFT_ID').single();
    check(gift);
  }
  const giftId = gift.data!.GIFT_ID;
  check(await admin.from('INVITATION_GIFT')
    .update({ ADDRESS: toText(input.address, 500), UPDATED_AT: new Date().toISOString() }).eq('GIFT_ID', giftId));

  const lists = [
    { table: 'INVITATION_GIFT_BANK', id: 'GIFT_BANK_ID', column: 'ACCOUNT', items: input.invitationGiftBank, field: 'account' },
    { table: 'INVITATION_GIFT_WALLET', id: 'GIFT_WALLET_ID', column: 'ADDRESS', items: input.invitationGiftWallet, field: 'address' },
  ];
  for (const { table, id, column, items, field } of lists) {
    const rows = (Array.isArray(items) ? (items as Json[]) : []).slice(0, 10).flatMap((item) => {
      const entries = (Array.isArray(item[field]) ? (item[field] as Json[]) : [])
        .filter((entry) => Object.values(entry).some((v) => String(v ?? '').trim()));
      return entries.length
        ? [{ GIFT_ID: giftId, [column]: convertKeysToSnakeCase(entries), OWNER: item.owner === 'BRIDE' ? 'BRIDE' : 'GROOM' }]
        : [];
    });
    // Tulis yang baru dulu, baru hapus yang lama: kalau gagal di tengah, rekening tidak hilang
    const old = await admin.from(table).select(id).eq('GIFT_ID', giftId);
    check(old);
    if (rows.length) check(await admin.from(table).insert(rows));
    for (const row of (old.data || []) as unknown as Record<string, string>[]) {
      check(await admin.from(table).delete().eq(id, row[id]));
    }
  }
}

/** Menyimpan bagian undangan yang berubah. Dipakai simpan otomatis di editor. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ invitationId: string }> }) {
  const { invitationId } = await params;
  const denied = await denyUnlessEditor(invitationId);
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (!body) return fail('Data tidak valid', 400);

  try {
    const admin = getAdminClient();
    const invitation = await admin.from('INVITATION').select('EVENT_CATEGORY').eq('INVITATION_ID', invitationId).single();
    check(invitation);
    const isWedding = invitation.data!.EVENT_CATEGORY === 'wedding';
    // Paling awal, sebelum data apa pun berubah
    if (body.dokumen !== undefined) await bekukan(invitationId);

    if (body.eventTitle !== undefined && !isWedding) {
      const title = toText(body.eventTitle, 100);
      if (!title) throw new InputError('Nama acara wajib diisi.');
      check(await admin.from('INVITATION').update({ EVENT_TITLE: title }).eq('INVITATION_ID', invitationId));
    }
    if (body.projectName !== undefined) check(await admin.from('INVITATION').update({ PROJECT_NAME: toText(body.projectName, 80) || null }).eq('INVITATION_ID', invitationId));
    if (Array.isArray(body.events)) await saveEvents(invitationId, body.events);
    if (body.gift) await saveGift(invitationId, body.gift);
    if (body.dataUser) await saveDataUser(invitationId, isWedding, body.dataUser);
    // Terakhir: nomor revisinya hanya boleh naik kalau yang lain sudah tersimpan
    const revisi = body.dokumen === undefined ? undefined : await saveDokumen(invitationId, body.dokumen, body.revisi);
    return NextResponse.json({ success: true, revisi });
  } catch (error) {
    if (error instanceof InputError) return fail(error.message, 400);
    if (error instanceof ConflictError) return fail('Undangan ini baru diubah di tab atau HP lain.', 409);
    console.error('Error saving invitation:', error);
    return fail('Perubahan gagal disimpan.', 500);
  }
}

/** Menghapus desain. Yang masih aktif hanya dihapus kalau pemiliknya sudah tahu link-nya ikut mati. */
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ invitationId: string }> }) {
  const { invitationId } = await params;
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;
  const { matikanLink } = await req.json().catch(() => ({}));
  const admin = getAdminClient();
  const now = await admin.from('INVITATION').select('INVITATION_STATUS, EXPIRED_AT, PACKAGE_TIER').eq('INVITATION_ID', invitationId).single();
  if (now.error) {
    console.error('Error loading design to delete:', now.error);
    return fail('Desain gagal dihapus. Coba lagi.', 500);
  }
  const aktif = invitationState({ invitationStatus: now.data.INVITATION_STATUS, expiredAt: now.data.EXPIRED_AT, packageTier: now.data.PACKAGE_TIER }) === 'active';
  if (aktif && matikanLink !== true) return fail('Undangan ini masih aktif. Kalau dihapus, tamu tidak bisa membukanya lagi.', 409);
  // Datanya tetap ada kalau pemiliknya berubah pikiran; link-nya dilepas supaya bisa dipakai lagi
  const { error } = await admin.from('INVITATION')
    .update({ IS_DELETED: true, DELETED_AT: new Date().toISOString(), INVITATION_URL: `hapus-${invitationId}` }).eq('INVITATION_ID', invitationId);
  if (error) {
    console.error('Error deleting design:', error);
    return fail('Desain gagal dihapus. Coba lagi.', 500);
  }
  return NextResponse.json({ success: true });
}
