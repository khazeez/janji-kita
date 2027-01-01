import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail, toText } from '@/lib/guests';
import { isTooMany, LIMIT_WINDOW, RECENT_LIMIT, senderHash } from '@/lib/guestBookLimit';
import { activeTier } from '@/lib/packages';
import { transformKeys } from '@/lib/utils';

type Context = { params: Promise<{ invitationId: string }> };

// Dibaca siapa saja yang membuka undangan: jangan sertakan alamat IP dan status kehadiran
const PUBLIC_COLUMNS = 'GUEST_ID, GUEST_NAME, MESSAGE, CREATED_AT';
const STATUSES = ['ATTENDING', 'NOT_ATTENDING', 'MAYBE'];

export async function GET(_req: NextRequest, { params }: Context) {
  const { data, error } = await getAdminClient()
    .from('GUEST_BOOK')
    .select(PUBLIC_COLUMNS)
    .eq('INVITATION_ID', (await params).invitationId)
    .order('CREATED_AT', { ascending: false })
    .limit(300);
  if (error) {
    console.error('Error loading guest book:', error);
    return fail('Ucapan gagal dimuat', 500);
  }
  return NextResponse.json({ data: transformKeys(data.filter((row) => row.MESSAGE).reverse()) });
}

/** Cloudflare mengisi sendiri cf-connecting-ip; di hosting lain header itu bisa dipalsukan pengirim */
const senderIp = (req: Request) =>
  (process.env.HOSTING === 'cloudflare' ? req.headers.get('cf-connecting-ip') : req.headers.get('x-forwarded-for')?.split(',')[0].trim()) || '';

export async function POST(req: NextRequest, { params }: Context) {
  const body = await req.json().catch(() => null);
  const guestName = toText(body?.guestName, 100);
  const status = body?.attendanceStatus;
  if (!guestName) return fail('Nama tamu wajib diisi', 400);
  if (!STATUSES.includes(status)) return fail('Pilih status kehadiran', 400);

  const { invitationId } = await params;
  const admin = getAdminClient();
  const message = toText(body.message, 500) || null;
  const sender = senderHash(senderIp(req), process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const [invitation, recent] = await Promise.all([
    admin.from('INVITATION').select('INVITATION_STATUS, EXPIRED_AT, PACKAGE_TIER').eq('INVITATION_ID', invitationId).eq('IS_DELETED', false).maybeSingle(),
    admin.from('GUEST_BOOK').select(`${PUBLIC_COLUMNS}, ATTENDANCE_STATUS, SENDER_HASH`).eq('INVITATION_ID', invitationId)
      .gte('CREATED_AT', new Date(Date.now() - LIMIT_WINDOW).toISOString()).limit(RECENT_LIMIT),
  ]);
  if (invitation.error || recent.error) {
    console.error('Error checking guest book:', invitation.error || recent.error);
    return fail('Jawaban gagal disimpan', 500);
  }
  const active = invitation.data && activeTier({
    invitationStatus: invitation.data.INVITATION_STATUS, expiredAt: invitation.data.EXPIRED_AT, packageTier: invitation.data.PACKAGE_TIER,
  });
  if (!active) return fail('Undangan ini sedang tidak aktif.', 404);
  // Terkirim dua kali karena sinyal putus: cukup dibalas dengan yang sudah ada
  const same = recent.data.find((r) => r.SENDER_HASH === sender && r.GUEST_NAME === guestName && r.MESSAGE === message && r.ATTENDANCE_STATUS === status);
  if (same) {
    const { GUEST_ID, GUEST_NAME, MESSAGE, CREATED_AT } = same;
    return NextResponse.json({ data: transformKeys({ GUEST_ID, GUEST_NAME, MESSAGE, CREATED_AT }) });
  }
  if (isTooMany(recent.data, sender)) return fail('Terlalu banyak kiriman. Coba lagi sekitar 10 menit lagi.', 429);

  const count = Math.trunc(Number(body.guestCount)) || 1;
  const { data, error } = await admin
    .from('GUEST_BOOK')
    .insert({
      INVITATION_ID: invitationId,
      SENDER_HASH: sender,
      GUEST_NAME: guestName,
      ATTENDANCE_STATUS: status,
      GUEST_COUNT: status === 'NOT_ATTENDING' ? 0 : Math.min(Math.max(count, 1), 20),
      MESSAGE: message,
    })
    .select(PUBLIC_COLUMNS)
    .single();
  if (error) {
    console.error('Error saving guest book:', error);
    return fail('Jawaban gagal disimpan', 500);
  }
  return NextResponse.json({ data: transformKeys(data) });
}
