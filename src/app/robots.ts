import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// Undangan, check-in, dan layar sapa sengaja tidak ditulis di sini: halamannya sudah noindex,
// dan mesin pencari harus bisa membukanya untuk membaca larangan itu.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/auth/', '/dashboard', '/create'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
