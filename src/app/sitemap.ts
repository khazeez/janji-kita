import type { MetadataRoute } from 'next';
import { EVENT_PAGES } from '@/lib/eventPages';
import { getPublicProducts } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const themes = (await getPublicProducts()) || [];
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/catalogue`, priority: 0.9 },
    { url: `${SITE_URL}/buku-tamu`, priority: 0.8 },
    ...EVENT_PAGES.map((page) => ({ url: `${SITE_URL}/undangan/${page.slug}`, priority: 0.8 })),
    ...themes.map((theme) => ({ url: `${SITE_URL}/catalogue/${encodeURIComponent(theme.productName)}`, priority: 0.6 })),
  ];
}
