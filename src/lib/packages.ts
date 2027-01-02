/**
 * Fitur tamu sebuah undangan terbit, dari kolom PACKAGE_TIER. Sekarang mengikuti kredit yang dipakai: silver = kredit gratis, gold = kredit berbayar.
 * Undangan dari masa paket (sampai awal 2027) tetap memakai kelas yang dibelinya. Tingkat template dan aset ada di lib/tingkat.
 */
export const TIERS = ['silver', 'gold', 'platinum'] as const;
export type Tier = (typeof TIERS)[number];

export interface Package {
  tier: Tier;
  /** Batas daftar tamu; null = tanpa batas */
  maxGuests: number | null;
  /** Check-in QR, layar sapa, dan rekap Excel */
  hasCheckin: boolean;
}

export const PACKAGES: Record<Tier, Package> = {
  silver: { tier: 'silver', maxGuests: 100, hasCheckin: false },
  gold: { tier: 'gold', maxGuests: null, hasCheckin: true },
  platinum: { tier: 'platinum', maxGuests: null, hasCheckin: true },
};
export const isTier = (value: unknown): value is Tier => TIERS.includes(value as Tier);

export const packageFeatures = (p: Package) => [
  p.maxGuests ? `Sampai ${p.maxGuests} tamu` : 'Tamu tanpa batas',
  p.hasCheckin ? 'Check-in QR, layar sapa, dan rekap Excel' : 'Tanpa check-in QR',
];

/** Kelas yang sedang berlaku; null = belum terbit atau masa aktifnya habis */
export function activeTier(invitation: { invitationStatus: string; expiredAt?: string | null; packageTier?: string | null }): Tier | null {
  if (invitation.invitationStatus !== 'published') return null;
  if (invitation.expiredAt && new Date(invitation.expiredAt) <= new Date()) return null;
  return isTier(invitation.packageTier) ? invitation.packageTier : 'gold';
}
