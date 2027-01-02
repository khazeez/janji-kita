import type { MetadataRoute } from 'next';
import { LANDING_PAGES } from '@/lib/stylePages';
import { ARTICLES, ARTICLE_DATE } from '@/lib/articles';
import { getPublicProducts } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const themes = (await getPublicProducts()) || [];
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/catalogue`, priority: 0.9 },
    { url: `${SITE_URL}/buku-tamu`, priority: 0.8 },
    ...LANDING_PAGES.map((page) => ({ url: `${SITE_URL}/undangan/${page.slug}`, priority: 0.8 })),
    { url: `${SITE_URL}/blog`, priority: 0.7 },
    ...ARTICLES.map((article) => ({ url: `${SITE_URL}/blog/${article.slug}`, lastModified: ARTICLE_DATE, priority: 0.6 })),
    ...['syarat', 'privasi', 'lisensi'].map((p) => ({ url: `${SITE_URL}/${p}`, priority: 0.3 })),
    ...themes.map((theme) => ({ url: `${SITE_URL}/catalogue/${encodeURIComponent(theme.productName)}`, priority: 0.6 })),
  ];
}
