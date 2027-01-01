import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { CATEGORY_INFO, EVENT_CATEGORIES, type EventCategory } from '@/lib/eventCategory';
import { fromWibInput } from '@/lib/eventTime';
import { fail, toText } from '@/lib/guests';
import { slugify, slugProblem } from '@/lib/slug';
import { getDataInvitationUserByUserId } from '@/models/invitationDetail';
import { createProfile, getProfileByUserId } from '@/models/profiles';

const MAX_DRAFTS = 3;

/** Semua undangan milik akun yang sedang login */
export async function GET() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return fail('Sesi login habis. Silakan login ulang.', 401);
  try {
    return NextResponse.json({ data: await getDataInvitationUserByUserId(user.id) });
  } catch (error) {
    console.error('Error loading invitations:', error);
    return fail('Undangan gagal dimuat.', 500);
  }
}

/** Membuat draft undangan dari isian minimal. Sisanya dilengkapi lewat editor. */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail('Sesi login habis. Silakan login ulang.', 401);

  const body = await req.json().catch(() => null);
  const category = body?.category as EventCategory;
  if (!EVENT_CATEGORIES.includes(category)) return fail('Pilih jenis acaranya dulu.', 400);

  const info = CATEGORY_INFO[category];
  const isWedding = category === 'wedding';
  const name = toText(body.name, 100);
  const partnerName = isWedding ? toText(body.partnerName, 100) : '';
  const startTime = fromWibInput(`${body.date}T${body.time}`);
  if (!name || (isWedding && !partnerName)) return fail('Nama wajib diisi.', 400);
  if (!startTime) return fail('Tanggal dan jam acara belum benar.', 400);

  const title = isWedding ? null : info.titleFor?.(name) || name;
  const person = isWedding || info.titleFor ? name : '';
  const admin = getAdminClient();

  const [product, drafts] = await Promise.all([
    admin.from('PRODUCT').select('PRODUCT_ID').eq('PRODUCT_ID', toText(body.productId, 36))
      .eq('IS_ACTIVE', true).eq('IS_DELETED', false).maybeSingle(),
    admin.from('INVITATION').select('INVITATION_ID,INVITATION_URL').eq('USER_ID', user.id)
      .eq('INVITATION_STATUS', 'draft').eq('IS_DELETED', false),
  ]);
  if (drafts.error) {
    console.error('Error counting drafts:', drafts.error);
    return fail('Undangan gagal dibuat. Silakan coba lagi.', 500);
  }
  if (!product.data) return fail('Tema tidak ditemukan. Pilih tema lain.', 400);
  if (drafts.data.length >= MAX_DRAFTS) {
    return fail(`Anda sudah punya ${drafts.data.length} undangan yang belum aktif. Aktifkan salah satu dulu.`, 409);
  }

  try {
    // INVITATION mengacu ke PROFILE, dan beberapa akun lama belum punya profil
    if (!(await getProfileByUserId(user.id))) {
      await createProfile(user.id, user.email || '', user.user_metadata?.full_name || user.email || 'User');
    }

    let base = slugify(title || `${name}-${partnerName}`);
    if (slugProblem(base)) base = slugify(`undangan-${base}`);
    const random = () => Math.random().toString(36).slice(2, 7);
    let invitationId = '';
    for (const slug of [base, `${base}-${body.date.slice(0, 4)}`, `${base}-${random()}`, `${base}-${random()}`]) {
      const { data, error } = await admin.from('INVITATION').insert({
        USER_ID: user.id,
        PRODUCT_ID: product.data.PRODUCT_ID,
        INVITATION_URL: slug,
        INVITATION_STATUS: 'draft',
        EVENT_CATEGORY: category,
        EVENT_TITLE: title,
      }).select('INVITATION_ID').single();
      if (data) {
        invitationId = data.INVITATION_ID;
        break;
      }
      if (error?.code !== '23505') throw error; // selain "link sudah dipakai"
    }
    if (!invitationId) throw new Error('Tidak menemukan link yang kosong');

    const results = await Promise.all([
      admin.from('INVITATION_DATA_USER').insert({
        INVITATION_ID: invitationId,
        GROOM_FULL_NAME: person,
        GROOM_NICK_NAME: person,
        BRIDE_FULL_NAME: partnerName,
        BRIDE_NICK_NAME: partnerName,
        GALLERY_PHOTOS: [],
      }),
      admin.from('INVITATION_EVENT').insert({
        INVITATION_ID: invitationId,
        EVENT_TYPE: isWedding ? 'RESEPSI' : 'OTHER',
        LOCATION: toText(body.location, 200),
        LOCATION_DETAIL: '',
        MAPS_URL: '',
        START_TIME: startTime,
        END_TIME: startTime, // sama dengan jam mulai = "selesai" belum ditentukan
      }),
      admin.from('INVITATION_GIFT').insert({ INVITATION_ID: invitationId, ADDRESS: '' }),
    ]);
    const failed = results.find((r) => r.error);
    if (failed) {
      // Jangan tinggalkan undangan setengah jadi; tabel lain ikut terhapus (ON DELETE CASCADE)
      await admin.from('INVITATION').delete().eq('INVITATION_ID', invitationId);
      throw failed.error;
    }
    return NextResponse.json({ invitationId });
  } catch (error) {
    console.error('Error creating invitation:', error);
    return fail('Undangan gagal dibuat. Isian Anda masih tersimpan, silakan coba lagi.', 500);
  }
}
