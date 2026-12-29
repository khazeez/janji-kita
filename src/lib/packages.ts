import { formatPrice } from './price';

/** Kelas undangan. Nilainya sama dengan kolom TIER tema dan PACKAGE_TIER undangan di database. */
export const TIERS = ['silver', 'gold', 'platinum'] as const;
export type Tier = (typeof TIERS)[number];

export interface Package {
  tier: Tier;
  name: string;
  price: number;
  /** Ciri tema di kelas ini */
  style: string;
  /** Batas daftar tamu; null = tanpa batas */
  maxGuests: number | null;
  /** Check-in QR, layar sapa, dan rekap Excel */
  hasCheckin: boolean;
  /** Masa aktif dalam bulan; null = selamanya */
  activeMonths: number | null;
}

export const PACKAGES: Record<Tier, Package> = {
  silver: { tier: 'silver', name: 'Santai', price: 79000, style: 'Tema sederhana yang rapi', maxGuests: 100, hasCheckin: false, activeMonths: 12 },
  gold: { tier: 'gold', name: 'Seru', price: 149000, style: 'Tema bergambar dan bergerak', maxGuests: null, hasCheckin: true, activeMonths: 12 },
  platinum: { tier: 'platinum', name: 'Spesial', price: 249000, style: 'Tema yang bercerita atau bisa dimainkan', maxGuests: null, hasCheckin: true, activeMonths: null },
};
export const PACKAGE_LIST = TIERS.map((tier) => PACKAGES[tier]);
export const LOWEST_PRICE = formatPrice(PACKAGES.silver.price);

export const isTier = (value: unknown): value is Tier => TIERS.includes(value as Tier);
/** Kelas sebuah tema. Nilai lain ("bronze") dianggap kelas terendah. */
export const themePackage = (tier?: string | null) => PACKAGES[isTier(tier) ? tier : 'silver'];
export const tierRank = (tier: Tier) => TIERS.indexOf(tier);

/** Urutan tema dari kelas terendah */
export const byTier = (a: { tier?: string }, b: { tier?: string }) => tierRank(themePackage(a.tier).tier) - tierRank(themePackage(b.tier).tier);

/** Isi tiap kelas, untuk kartu harga dan halaman tema */
export const packageFeatures = (p: Package) => [
  p.maxGuests ? `Daftar sampai ${p.maxGuests} tamu` : 'Jumlah tamu tanpa batas',
  ...(p.hasCheckin ? ['Check-in QR, layar sapa, dan rekap Excel'] : []),
  p.activeMonths ? `Aktif ${p.activeMonths / 12} tahun` : 'Aktif selamanya',
];
export const SHARED_FEATURES = [
  'Link undangan sendiri untuk tiap tamu',
  'Konfirmasi hadir dan ucapan',
  'Hitung mundur, peta, dan musik latar',
  'Alamat, rekening, dan e-wallet untuk kado',
];

/** Kelas yang sedang berlaku; null = belum dibayar atau masa aktifnya habis */
export function activeTier(invitation: { invitationStatus: string; expiredAt?: string | null; packageTier?: string | null }): Tier | null {
  if (invitation.invitationStatus !== 'published') return null;
  if (invitation.expiredAt && new Date(invitation.expiredAt) <= new Date()) return null;
  return isTier(invitation.packageTier) ? invitation.packageTier : 'gold';
}
