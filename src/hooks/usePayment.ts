import { useState } from 'react';
import { toast } from 'sonner';

/** Membuka halaman bayar untuk satu undangan */
export function usePayment() {
  const [payingId, setPayingId] = useState<string | null>(null);
  const pay = async (invitationId: string) => {
    setPayingId(invitationId);
    try {
      const res = await fetch('/api/payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId }),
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
