import { useState } from 'react';
import { toast } from 'sonner';
import type { Tier } from '@/lib/packages';

/** Membuka halaman bayar untuk satu undangan. `amount` = harga yang dilihat pengguna, dicek lagi di server. */
export function usePayment() {
  const [payingId, setPayingId] = useState<string | null>(null);
  const pay = async (invitationId: string, tier?: Tier, amount?: number) => {
    setPayingId(invitationId);
    try {
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId, tier, amount }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || 'Halaman pembayaran belum bisa dibuka. Silakan coba lagi.');
      window.location.assign(result.url);
    } catch (error) {
      setPayingId(null);
      toast.error(error instanceof TypeError ? 'Koneksi terputus. Silakan coba lagi.' : (error as Error).message);
    }
  };
  return { payingId, pay };
}
