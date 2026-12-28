import { redirect } from 'next/navigation';

// Dari halaman tema: tema sudah dipilih, tinggal isi acaranya
export default async function CreateWithTheme({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  redirect(`/create?theme=${encodeURIComponent(productId)}`);
}
