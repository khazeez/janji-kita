import ThemeDetail from '@/components/catalogue/ThemeDetail';

export default async function ThemePage({ params }: { params: Promise<{ productName: string }> }) {
  return <ThemeDetail light productName={(await params).productName} backTo='/catalogue' />;
}
