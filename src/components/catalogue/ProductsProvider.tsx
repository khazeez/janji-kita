'use client';

import type { ReactNode } from 'react';
import { SWRConfig } from 'swr';
import type { Product } from '@/types/interface';

/** Tema dari server langsung tampil di HTML; useProducts() tetap memperbaruinya di browser */
export default function ProductsProvider({ products, children }: { products: Product[] | null; children: ReactNode }) {
  return <SWRConfig value={products ? { fallback: { products } } : {}}>{children}</SWRConfig>;
}
