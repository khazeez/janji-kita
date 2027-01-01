import type { Metadata } from 'next';

// Diisi otomatis oleh Vercel: domain produksi proyek ini, tanpa https://
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Alamat resmi situs untuk canonical, sitemap, dan gambar saat link dibagikan. Ganti lewat NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || `https://${vercelDomain || 'janji-kita.aziz-rani-love.workers.dev'}`).replace(/\/$/, '');
export const SITE_NAME = 'JanjiKita';
export const SITE_DESCRIPTION =
  'Bikin undangan digital untuk pernikahan, ulang tahun, khitanan, dan acara lain. Sebar lewat WhatsApp, pantau siapa yang datang, dan check-in tamu pakai QR. Mulai Rp79.000 sekali bayar.';

const IMAGE = { url: '/og.jpg', width: 1200, height: 630, alt: 'Undangan digital JanjiKita dengan berbagai tema' };

/** Metadata satu halaman publik: judul, canonical, dan kartu saat link-nya dibagikan */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, locale: 'id_ID', type: 'website', images: [IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [IMAGE.url] },
  };
}

export const breadcrumbs = (items: [name: string, path: string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path })),
});
