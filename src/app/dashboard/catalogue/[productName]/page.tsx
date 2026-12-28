import ThemeDetail from '@/components/catalogue/ThemeDetail';

export default async function DashboardThemePage({ params }: { params: Promise<{ productName: string }> }) {
  return <ThemeDetail productName={(await params).productName} backTo='/dashboard/catalogue' />;
}
