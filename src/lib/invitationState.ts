import { activeTier } from '@/lib/packages';

export type InvitationState = 'active' | 'draft' | 'expired';

/** Satu aturan untuk halaman tamu dan dashboard. Tanpa EXPIRED_AT berarti tidak pernah habis. */
export function invitationState(invitation: Parameters<typeof activeTier>[0]): InvitationState {
  if (activeTier(invitation)) return 'active';
  return invitation.invitationStatus === 'draft' ? 'draft' : 'expired';
}
