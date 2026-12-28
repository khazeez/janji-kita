import ThemeDetail from '@/components/catalogue/ThemeDetail';

export default async function ThemePage({ params }: { params: Promise<{ productName: string }> }) {
  return (
    <main className='min-h-dvh bg-gray-900 px-4 pt-4'>
      <ThemeDetail productName={(await params).productName} backTo='/catalogue' />
    </main>
  );
}
