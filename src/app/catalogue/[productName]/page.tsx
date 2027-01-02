import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ThemeDetail from '@/components/catalogue/ThemeDetail';
import JsonLd from '@/components/seo/JsonLd';
import { toCategory } from '@/lib/eventCategory';
import { getPublicProducts } from '@/lib/products';
import { breadcrumbs, pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ productName: string }>; searchParams: Promise<{ acara?: string | string[] }> };

/** Tema menurut alamatnya. undefined = tidak ada, null = daftar tema gagal dimuat. */
async function findTheme(params: Props['params']) {
  const { productName } = await params;
  let name = productName;
  try {
    name = decodeURIComponent(productName);
  } catch {}
  const products = await getPublicProducts();
  return products && products.find((p) => p.productName === name);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const theme = await findTheme(params);
  if (!theme) return { title: 'Tema undangan digital' };
  return pageMetadata({
    title: `Undangan Digital Tema ${theme.productName} | JanjiKita`,
    description: `${theme.description ? `${theme.description.replace(/\.?\s*$/, '')}. ` : ''}Coba undangan digital tema ${theme.productName} dengan nama acaramu. Susun sendiri, lalu aktifkan kalau sudah siap.`,
    path: `/catalogue/${encodeURIComponent(theme.productName)}`,
  });
}

export default async function ThemePage({ params, searchParams }: Props) {
  const [theme, { acara }] = await Promise.all([findTheme(params), searchParams]);
  if (theme === undefined) notFound();
  return (
    <>
      {theme && <JsonLd data={breadcrumbs([['Beranda', '/'], ['Tema undangan', '/catalogue'], [theme.productName, `/catalogue/${encodeURIComponent(theme.productName)}`]])} />}
      <ThemeDetail publik productName={(await params).productName} backTo='/catalogue' initialCategory={acara ? toCategory(acara) : null} />
    </>
  );
}
