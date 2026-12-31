import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { getPaidPackage } from '@/lib/packageAccess';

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

/** Daftar acara untuk seorang tamu. Kosong berarti semua acara. */
export function toEventIds(value: unknown) {
  const ids = Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string' && /^[\w-]{1,60}$/.test(v)).slice(0, 10) : [];
  return ids.length ? ids : null;
}

/** Acara yang boleh dilihat pemegang kode ini, atau null kalau tidak dibatasi */
export async function getGuestEventIds(invitationId: string, code: string) {
  const { data, error } = await getAdminClient()
    .from('INVITATION_GUEST').select('EVENT_IDS').eq('INVITATION_ID', invitationId).eq('GUEST_CODE', code.toUpperCase()).maybeSingle();
  if (error) console.error('Error loading guest events:', error);
  return toEventIds(data?.EVENT_IDS);
}

export function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** Email yang sudah terbukti milik akun ini. Email yang belum dikonfirmasi tidak boleh membuka akses. */
export function verifiedEmail(user: User) {
  return user.email_confirmed_at && user.email ? user.email.toLowerCase() : null;
}

/** Peran akun yang sedang login: pemilik, editor yang diundang, atau null */
export async function getInvitationRole(invitationId: string): Promise<{ user: User | null; role: 'owner' | 'editor' | null }> {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return { user: null, role: null };
  const admin = getAdminClient();
  const { data, error } = await admin
    .from('INVITATION').select('USER_ID').eq('INVITATION_ID', invitationId).eq('IS_DELETED', false).maybeSingle();
  if (error) console.error('Error checking invitation owner:', error);
  if (!data) return { user, role: null };
  if (data.USER_ID === user.id) return { user, role: 'owner' };

  const email = verifiedEmail(user);
  if (!email) return { user, role: null };
  const collaborator = await admin
    .from('INVITATION_COLLABORATOR').select('EMAIL').eq('INVITATION_ID', invitationId).eq('EMAIL', email).maybeSingle();
  if (collaborator.error) console.error('Error checking collaborator:', collaborator.error);
  return { user, role: collaborator.data ? 'editor' : null };
}

async function deny(invitationId: string | null | undefined, roles: string[]) {
  if (!invitationId) return fail('invitationId wajib diisi', 400);
  const { user, role } = await getInvitationRole(invitationId);
  if (!user) return fail('Sesi login habis. Silakan login ulang.', 401);
  return role && roles.includes(role) ? null : fail('Undangan tidak ditemukan', 404);
}

/** Mengembalikan respons error kalau user bukan pemilik undangan, null kalau boleh lanjut. */
export const denyUnlessOwner = (invitationId: string | null | undefined) => deny(invitationId, ['owner']);
/** Sama, tapi editor yang diundang juga boleh. */
export const denyUnlessEditor = (invitationId: string | null | undefined) => deny(invitationId, ['owner', 'editor']);

/** Link yang dibuat waktu masih draf ikut mati kalau kelas yang dibeli tidak punya check-in */
const hasCheckin = async (invitationId: string) => (await getPaidPackage(invitationId))?.hasCheckin ?? true;

export async function getInvitationIdByToken(token: string): Promise<string | null> {
  const { data, error } = await getAdminClient()
    .from('INVITATION_CHECKIN_LINK')
    .select('INVITATION_ID')
    .eq('TOKEN', token)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data && (await hasCheckin(data.INVITATION_ID)) ? data.INVITATION_ID : null;
}

/**
 * Kunci layar sapa, diturunkan dari token check-in. Layar ini dilihat umum, jadi kuncinya hanya bisa membaca
 * nama yang baru datang dan tidak bisa dibalik menjadi token check-in. Ganti link check-in = kunci ini ikut mati.
 */
export function createGreetingKey(invitationId: string, token: string) {
  return `${invitationId}.${createHash('sha256').update(`sapa:${token}`).digest('base64url')}`;
}

export async function getInvitationIdByGreetingKey(key: string): Promise<string | null> {
  const invitationId = key.split('.')[0];
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(invitationId)) return null;
  const { data, error } = await getAdminClient()
    .from('INVITATION_CHECKIN_LINK')
    .select('TOKEN')
    .eq('INVITATION_ID', invitationId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const expected = Buffer.from(createGreetingKey(invitationId, data.TOKEN));
  const given = Buffer.from(key);
  return expected.length === given.length && timingSafeEqual(expected, given) && (await hasCheckin(invitationId)) ? invitationId : null;
}
