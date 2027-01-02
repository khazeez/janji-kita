import type { ReactNode } from 'react';

/** Memberi variabel huruf tema ke isinya tanpa menambah kotak di tata letak */
export const bungkus = (...kelas: string[]) => function HurufTema({ children }: { children: ReactNode }) {
  return <div className={kelas.join(' ')} style={{ display: 'contents' }}>{children}</div>;
};
