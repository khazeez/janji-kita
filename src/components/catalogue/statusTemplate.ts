import type { Akun } from '@/hooks/useData';
import { formatPrice } from '@/lib/price';
import { bolehPakai, keTingkat } from '@/lib/tingkat';
import type { Product } from '@/types/interface';

export const hargaTemplate = (t: Product) => Number(t.promoPriceNoPhoto) || 0;
/** Gratis, milikmu, atau harganya. Tanpa akun, semua yang berbayar dianggap belum dimiliki. */
export function statusTemplate(t: Product, akun?: Akun) {
  const harga = hargaTemplate(t);
  const gratis = keTingkat(t.tier) === 'bronze';
  const bisa = bolehPakai(t, akun);
  return { bisa, gratis, harga, label: gratis ? 'Gratis' : bisa ? 'Milikmu' : harga ? formatPrice(harga) : 'Belum dijual' };
}
