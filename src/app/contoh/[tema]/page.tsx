import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ThemeDemo from '@/components/catalogue/ThemeDemo';
import { toCategory } from '@/lib/eventCategory';
import { getPublicProducts } from '@/lib/products';

type Props = {
  params: Promise<{ tema: string }>;
  searchParams: Promise<{ acara?: string | string[]; dari?: string | string[]; asli?: string }>;
};

const themeName = async (params: Props['params']) => {
  const { tema } = await params;
  try {
    return decodeURIComponent(tema);
  } catch {
    return tema;
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // Isinya undangan contoh; yang dicari orang adalah halaman temanya di katalog
  return { title: `Contoh undangan tema ${await themeName(params)}`, robots: { index: false, follow: true } };
}

export default async function DemoPage({ params, searchParams }: Props) {
  const [name, { acara, dari, asli }, products] = await Promise.all([themeName(params), searchParams, getPublicProducts()]);
  if (products && !products.some((p) => p.productName === name)) notFound();
  const category = toCategory(acara);
  return (
    <ThemeDemo
      name={name} category={category} now={new Date().toISOString()} asli={asli === '1' && process.env.NODE_ENV !== 'production'}
      backTo={`${dari === 'dashboard' ? '/dashboard' : ''}/catalogue/${encodeURIComponent(name)}?acara=${category}`}
    />
  );
}
