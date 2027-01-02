'use client';

import { useEffect } from 'react';
import GuestPass from '@/components/guest/GuestPass';
import { activeTier, PACKAGES } from '@/lib/packages';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { MerekProvider } from '@/theme/kit';
import { temaUntuk } from '@/theme/registry';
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
  const Theme = temaUntuk(data);
  const tier = activeTier(data);
  return (
    <>
      <MerekProvider value={tier === 'silver' && KEBIJAKAN.merekDiGratis}><Theme data={data} /></MerekProvider>
      {tier && PACKAGES[tier].hasCheckin && <GuestPass invitationId={data.invitationId} />}
    </>
  );
}
