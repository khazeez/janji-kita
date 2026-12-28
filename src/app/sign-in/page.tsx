import type { Metadata } from 'next';
import LoginPage from '@/components/auth/SignIn';

export const metadata: Metadata = {
  title: 'Masuk',
  description: 'Masuk ke JanjiKita dengan akun Google untuk membuat undangan dan mengatur daftar tamu.',
  alternates: { canonical: '/sign-in' },
};

export default function SignIn() {
  return <LoginPage />;
}
