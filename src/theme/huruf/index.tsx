import dynamic from 'next/dynamic';
import type { ComponentType, ReactNode } from 'react';
import { temaDasar } from '../varian';

/** Huruf bawaan tiap template untuk kanvas: 'tema' judulnya, 'isi' tulisan biasanya. Diunduh hanya kalau dipakai. */
const HURUF: Record<string, ComponentType<{ children: ReactNode }>> = {
  Aurora: dynamic(() => import('./aurora')),
  Bali: dynamic(() => import('./bali')),
  Beludru: dynamic(() => import('./beludru')),
  Coretan: dynamic(() => import('./coretan')),
  Glasses: dynamic(() => import('./glasses')),
  Gulungan: dynamic(() => import('./gulungan')),
  Hindu: dynamic(() => import('./hindu')),
  Islami: dynamic(() => import('./islami')),
  Jawa: dynamic(() => import('./jawa')),
  Katolik: dynamic(() => import('./katolik')),
  Kinetik: dynamic(() => import('./kinetik')),
  Lorong: dynamic(() => import('./lorong')),
  Manga: dynamic(() => import('./manga')),
  Minang: dynamic(() => import('./minang')),
  Monokrom: dynamic(() => import('./monokrom')),
  Origami: dynamic(() => import('./origami')),
  Pahlawan: dynamic(() => import('./pahlawan')),
  'Pecel Lele': dynamic(() => import('./pecel-lele')),
  Petualangan: dynamic(() => import('./petualangan')),
  Poster: dynamic(() => import('./poster')),
  Robotika: dynamic(() => import('./robotika')),
  Samudra: dynamic(() => import('./samudra')),
  Shinobi: dynamic(() => import('./shinobi')),
};
export const hurufTema = (nama?: string): ComponentType<{ children: ReactNode }> | undefined => HURUF[temaDasar(nama)];
export default function BingkaiHuruf({ nama, children }: { nama?: string; children: ReactNode }) {
  const Huruf = HURUF[temaDasar(nama)];
  return Huruf ? <Huruf>{children}</Huruf> : children;
}
