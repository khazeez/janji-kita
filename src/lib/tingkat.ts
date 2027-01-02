/** Tingkat template dan aset, dari terendah. Nilainya sama dengan kolom TIER di database.
    Awas: nama yang tampil bergeser satu dari nilainya. Nilai 'silver' tampil sebagai Premium Bronze, dan seterusnya. */
export const TINGKAT = ['bronze', 'silver', 'gold', 'platinum'] as const;
export type Tingkat = (typeof TINGKAT)[number];
export const NAMA_TINGKAT: Record<Tingkat, string> = { bronze: 'Free', silver: 'Premium Bronze', gold: 'Premium Silver', platinum: 'Premium Gold' };
export const TENTANG_TINGKAT: Record<Tingkat, string> = {
  bronze: 'Halaman kosong, template Free, serta hiasan dan animasi Free.',
  silver: 'Satu template pilihanmu, dan semua hiasan dan animasi Premium Bronze ikut terbuka.',
  gold: 'Satu template pilihanmu, dan semua hiasan dan animasi sampai Premium Silver ikut terbuka.',
  platinum: 'Satu template pilihanmu, dan semua hiasan dan animasi ikut terbuka.',
};
/** Nama tingkat di alamat halaman, misalnya ?tingkat=premium-bronze */
export const slugTingkat = (t: Tingkat) => NAMA_TINGKAT[t].toLowerCase().replace(' ', '-');
export const dariSlug = (v: unknown): Tingkat | '' => TINGKAT.find((t) => slugTingkat(t) === v) || '';

export const keTingkat = (v: unknown): Tingkat => TINGKAT.find((t) => t === v) || 'bronze';
export const peringkat = (t: unknown) => TINGKAT.indexOf(keTingkat(t));
/** Aset tingkat ini terbuka untuk akun dengan tingkat tertinggi `punya` */
export const terbuka = (aset: Tingkat, punya: Tingkat) => peringkat(aset) <= peringkat(punya);
export const menurutTingkat = (a: { tier?: string }, b: { tier?: string }) => peringkat(a.tier) - peringkat(b.tier);

export interface Hak {
  /** Tingkat aset tertinggi */
  tingkat: Tingkat;
  /** Template berbayar yang dimiliki */
  template: string[];
  kredit: { gratis: number; berbayar: number };
}
/** Template Free milik semua orang; yang lain harus dibeli satu per satu */
export const bolehPakai = (produk: { productId: string; tier?: string }, hak?: Pick<Hak, 'template'>) => keTingkat(produk.tier) === 'bronze' || !!hak?.template.includes(produk.productId);
