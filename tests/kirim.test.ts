import { describe, expect, it } from 'vitest';
import { nextToSend } from '@/lib/sendQueue';

const guest = (guestId: string, sentAt: string | null = null, isWalkIn = false) => ({ guestId, sentAt, isWalkIn });

describe('antrean kirim undangan', () => {
  it('melewati yang sudah dikirimi, tamu tambahan, dan yang dilewati', () => {
    const guests = [guest('a', '2027-01-01'), guest('b', null, true), guest('c'), guest('d')];
    expect(nextToSend(guests, [])?.guestId).toBe('c');
    expect(nextToSend(guests, ['c'])?.guestId).toBe('d');
    expect(nextToSend(guests, ['c', 'd'])).toBeUndefined();
  });
});
