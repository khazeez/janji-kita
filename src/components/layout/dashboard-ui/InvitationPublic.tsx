'use client';

import { useEffect } from 'react';
import GuestPass from '@/components/guest/GuestPass';
import { activeTier, PACKAGES } from '@/lib/packages';
import { getTheme } from '@/theme/registry';
import type { AllInvitationData } from '@/types/interface';

/** Satu HP dihitung sekali sehari */
function useCountView(invitationId: string) {
  useEffect(() => {
    const key = `dibuka-${invitationId}`;
    const today = new Date().toDateString();
    try {
      if (localStorage.getItem(key) === today) return;
      localStorage.setItem(key, today);
    } catch {}
    fetch(`/api/invitation/${invitationId}/view`, { method: 'POST', keepalive: true }).catch(() => {});
  }, [invitationId]);
}

/** Undangan aktif seperti yang dibuka tamu. Yang tidak aktif sudah ditahan di server. */
export default function InvitationPublic({ data }: { data: AllInvitationData }) {
  useCountView(data.invitationId);
  const Theme = getTheme(data.product.productName) || getTheme('Glasses')!;
  const tier = activeTier(data);
  return (
    <>
      <Theme data={data} />
      {tier && PACKAGES[tier].hasCheckin && <GuestPass invitationId={data.invitationId} />}
    </>
  );
}
