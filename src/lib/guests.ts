import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAdminClient } from '@/lib/supabase/admin';

// Tanpa 0/O dan 1/I supaya kode mudah dibaca. Panjang alfabet 32, jadi tidak bias.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function createGuestCode() {
  return Array.from(randomBytes(10), (b) => ALPHABET[b % 32]).join('');
}

export function createCheckinToken() {
  return randomBytes(24).toString('base64url');
}

export function toPax(value: unknown, max = 50, fallback = 1) {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, max) : Math.min(fallback, max);
}

export function toText(value: unknown, max: number) {
  return String(value ?? '').trim().slice(0, max);
}

export function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** Mengembalikan respons error kalau user bukan pemilik undangan, null kalau boleh lanjut. */
export async function denyUnlessOwner(invitationId: string | null | undefined) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail('Sesi login habis. Silakan login ulang.', 401);
  if (!invitationId) return fail('invitationId wajib diisi', 400);

  const { data, error } = await getAdminClient()
    .from('INVITATION')
    .select('USER_ID')
    .eq('INVITATION_ID', invitationId)
    .eq('IS_DELETED', false)
    .maybeSingle();

  if (error) {
    console.error('Error checking invitation owner:', error);
    return fail('Gagal memeriksa undangan', 500);
  }
  if (!data || data.USER_ID !== user.id) return fail('Undangan tidak ditemukan', 404);
  return null;
}

export async function getInvitationIdByToken(token: string): Promise<string | null> {
  const { data, error } = await getAdminClient()
    .from('INVITATION_CHECKIN_LINK')
    .select('INVITATION_ID')
    .eq('TOKEN', token)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.INVITATION_ID ?? null;
}
