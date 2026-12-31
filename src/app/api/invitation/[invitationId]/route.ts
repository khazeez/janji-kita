import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessEditor, fail, toText } from '@/lib/guests';
import { bacaSusunan } from '@/lib/susunan';
import { convertKeysToSnakeCase } from '@/lib/toSnackCase';

/** Error yang pesannya boleh dibaca pengguna */
class InputError extends Error {}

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
  if (input.layout !== undefined) {
    const susunan = bacaSusunan(input.layout);
    row.LAYOUT = Object.values(susunan).some((list) => list.length) ? susunan : null;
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

    if (body.eventTitle !== undefined && !isWedding) {
      const title = toText(body.eventTitle, 100);
      if (!title) throw new InputError('Nama acara wajib diisi.');
      check(await admin.from('INVITATION').update({ EVENT_TITLE: title }).eq('INVITATION_ID', invitationId));
    }
    if (body.dataUser) await saveDataUser(invitationId, isWedding, body.dataUser);
    if (Array.isArray(body.events)) await saveEvents(invitationId, body.events);
    if (body.gift) await saveGift(invitationId, body.gift);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof InputError) return fail(error.message, 400);
    console.error('Error saving invitation:', error);
    return fail('Perubahan gagal disimpan.', 500);
  }
}
