import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { ThemeProps } from './kit';
import { VARIAN } from './varian';

/** Nama produk di database → kode temanya. Tiap tema diunduh hanya kalau dipakai. */
const THEMES: Record<string, ComponentType<ThemeProps>> = {
  Glasses: dynamic(() => import('./gold/elegan/glasses/main')),
  Traditional: dynamic(() => import('./gold/traditional/main')),
  Aurora: dynamic(() => import('./aurora/main')),
  Beludru: dynamic(() => import('./beludru/main')),
  Coretan: dynamic(() => import('./coretan/main')),
  Petualangan: dynamic(() => import('./petualangan/main')),
  Poster: dynamic(() => import('./poster/main')),
  Samudra: dynamic(() => import('./samudra/main')),
  Monokrom: dynamic(() => import('./monokrom/main')),
  Shinobi: dynamic(() => import('./shinobi/main')),
  Gulungan: dynamic(() => import('./gulungan/main')),
  Robotika: dynamic(() => import('./robotika/main')),
  Origami: dynamic(() => import('./origami/main')),
  Lorong: dynamic(() => import('./lorong/main')),
  Jawa: dynamic(() => import('./jawa/main')),
  Minang: dynamic(() => import('./minang/main')),
  Bali: dynamic(() => import('./bali/main')),
  Islami: dynamic(() => import('./islami/main')),
  Hindu: dynamic(() => import('./hindu/main')),
  Katolik: dynamic(() => import('./katolik/main')),
  Pahlawan: dynamic(() => import('./pahlawan/main')),
  Manga: dynamic(() => import('./manga/main')),
  'Pecel Lele': dynamic(() => import('./pecel-lele/main')),
  Kinetik: dynamic(() => import('./kinetik/main')),
};
THEMES.Adat = THEMES.Traditional;
for (const [nama, { dasar }] of Object.entries(VARIAN)) THEMES[nama] = THEMES[dasar];

export const getTheme = (productName?: string) => THEMES[productName || ''] as ComponentType<ThemeProps> | undefined;
