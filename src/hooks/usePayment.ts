import { useState } from 'react';
import { requestJson, showError } from '@/lib/requestJson';

export type JenisBeli = 'template' | 'kredit' | 'perpanjang';

/** Membuka halaman bayar QRIS. `amount` = harga yang dilihat pengguna, dicek lagi di server. */
export function usePayment() {
  const [payingId, setPayingId] = useState<string | null>(null);
  const pay = async (jenis: JenisBeli, id: string, amount: number) => {
    setPayingId(id);
    try {
      const { url } = await requestJson<{ url: string }>('/api/payment', 'POST', { jenis, id, amount });
      window.location.assign(url);
    } catch (error) {
      setPayingId(null);
      showError(error instanceof TypeError ? new Error('Koneksi terputus. Silakan coba lagi.') : error);
    }
  };
  return { payingId, pay };
}
