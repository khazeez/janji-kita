// Hanya untuk server: hak akun dibaca dari database, tidak pernah dari browser
import { getAdminClient } from '@/lib/supabase/admin';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { createProfile, getProfileByUserId } from '@/models/profiles';
import { BAWAAN_TEMPLAT, kodeTemplat } from '@/lib/templat/bawaan';
import { keTingkat, peringkat, TINGKAT, type Hak, type Tingkat } from '@/lib/tingkat';
import { createClient } from '@/lib/supabase/server';
import type { User } from '@supabase/supabase-js';

export const akunMasuk = async () => (await (await createClient()).auth.getUser()).data.user;

/** Beberapa akun lama belum punya profil. Kredit gratis hanya pernah tercatat sekali, berapa kali pun ini dipanggil. */
export async function siapkanAkun(user: User) {
  if (!(await getProfileByUserId(user.id))) await createProfile(user.id, user.email || '', user.user_metadata?.full_name || user.email || 'User');
  const { error } = await getAdminClient().rpc('grant_signup_credits', { p_user: user.id, p_amount: KEBIJAKAN.kreditGratis });
  if (error) throw new Error(error.message);
}

export async function bacaHak(userId: string): Promise<Hak> {
  const admin = getAdminClient();
  const [lisensi, kredit] = await Promise.all([
    admin.from('TEMPLATE_LICENSE').select('PRODUCT_ID, EXPIRED_AT, PRODUCT!TEMPLATE_LICENSE_PRODUCT_ID_fkey(TIER)').eq('USER_ID', userId).is('REVOKED_AT', null),
    admin.from('CREDIT_LEDGER').select('DELTA, SOURCE').eq('USER_ID', userId),
  ]);
  if (lisensi.error || kredit.error) throw new Error((lisensi.error || kredit.error)!.message);
  const berlaku = lisensi.data.filter((l) => !l.EXPIRED_AT || new Date(l.EXPIRED_AT) > new Date());
  const punya = new Set(berlaku.map((l) => keTingkat((l.PRODUCT as unknown as { TIER: string } | null)?.TIER)));
  const saldo = (sumber: string) => kredit.data.reduce((n, k) => n + (k.SOURCE === sumber ? k.DELTA : 0), 0);
  return {
    tingkat: [...TINGKAT].reverse().find((t) => punya.has(t)) || 'bronze',
    template: berlaku.map((l) => l.PRODUCT_ID),
    kredit: { gratis: saldo('free'), berbayar: saldo('paid') },
  };
}

/** Aset yang boleh dipakai di satu desain: setingkat milik pemiliknya atau templatenya, ditambah yang memang bawaan templatenya. Berlaku juga saat yang mengedit temannya. */
export async function hakDesain(invitationId: string): Promise<{ tingkat: Tingkat; bawaan: readonly string[] }> {
  const { data, error } = await getAdminClient().from('INVITATION').select('USER_ID, PRODUCT!INVITATION_PRODUCT_ID_fkey(PRODUCT_NAME, TIER)').eq('INVITATION_ID', invitationId).single();
  if (error) throw new Error(error.message);
  const produk = data.PRODUCT as unknown as { PRODUCT_NAME: string; TIER: string } | null;
  const [punya, template] = [(await bacaHak(data.USER_ID)).tingkat, keTingkat(produk?.TIER)];
  return { tingkat: peringkat(template) > peringkat(punya) ? template : punya, bawaan: BAWAAN_TEMPLAT[kodeTemplat(produk?.PRODUCT_NAME || '')] || [] };
}
