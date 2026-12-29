import { getAdminClient } from '@/lib/supabase/admin';
import { PACKAGES, isTier, type Package } from '@/lib/packages';

/** Kelas yang sudah dibayar. null = masih draf, jadi fiturnya boleh dicoba dulu. */
export async function getPaidPackage(invitationId: string): Promise<Package | null> {
  const { data, error } = await getAdminClient()
    .from('INVITATION').select('PACKAGE_TIER').eq('INVITATION_ID', invitationId).maybeSingle();
  if (error) throw new Error(error.message);
  return isTier(data?.PACKAGE_TIER) ? PACKAGES[data.PACKAGE_TIER] : null;
}
