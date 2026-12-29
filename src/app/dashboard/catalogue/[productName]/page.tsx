import ThemeDetail from '@/components/catalogue/ThemeDetail';
import { toCategory } from '@/lib/eventCategory';

type Props = { params: Promise<{ productName: string }>; searchParams: Promise<{ acara?: string | string[] }> };

export default async function DashboardThemePage({ params, searchParams }: Props) {
  const [{ productName }, { acara }] = await Promise.all([params, searchParams]);
  return <ThemeDetail productName={productName} backTo='/dashboard/catalogue' initialCategory={acara ? toCategory(acara) : null} />;
}
