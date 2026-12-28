import { redirect } from 'next/navigation';

// Daftar dan masuk sekarang satu halaman; alamat lama tetap berfungsi
export default function Register() {
  redirect('/sign-in');
}
