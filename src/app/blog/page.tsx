import { redirect } from 'next/navigation';

// Belum ada isinya; diarahkan ke beranda supaya halaman kosong tidak masuk hasil pencarian
export default function Page() {
  redirect('/');
}
