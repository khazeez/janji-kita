import type { Guest } from '@/types/guest';

/** Tamu berikutnya yang belum dikirimi dan tidak dilewati */
export const nextToSend = <T extends Pick<Guest, 'guestId' | 'sentAt' | 'isWalkIn'>>(guests: T[], skipped: string[]) =>
  guests.find((g) => !g.sentAt && !g.isWalkIn && !skipped.includes(g.guestId));
