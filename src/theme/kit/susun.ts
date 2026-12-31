import { createContext, useContext, useEffect } from 'react';
import type { Part } from '@/lib/susunan';

/** Editor perlu tahu urutan asli tema yang sedang tampil. Di undangan tamu tidak ada yang mendengarkan. */
export const SusunContext = createContext<((order: Part[]) => void) | null>(null);

export function useSusun(order: Part[]) {
  const lapor = useContext(SusunContext);
  const kunci = order.join();
  useEffect(() => lapor?.(kunci.split(',') as Part[]), [lapor, kunci]);
}
