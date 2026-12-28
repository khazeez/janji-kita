import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { ThemeProps } from './kit';

/** Nama produk di database → kode temanya. Tiap tema diunduh hanya kalau dipakai. */
const THEMES: Record<string, ComponentType<ThemeProps>> = {
  Glasses: dynamic(() => import('./gold/elegan/glasses/main')),
  Traditional: dynamic(() => import('./gold/traditional/main')),
  Aurora: dynamic(() => import('./aurora/main')),
  Beludru: dynamic(() => import('./beludru/main')),
  Coretan: dynamic(() => import('./coretan/main')),
  Petualangan: dynamic(() => import('./petualangan/main')),
  Poster: dynamic(() => import('./poster/main')),
};
THEMES.Adat = THEMES.Traditional;

export const getTheme = (productName?: string) => THEMES[productName || ''] as ComponentType<ThemeProps> | undefined;
