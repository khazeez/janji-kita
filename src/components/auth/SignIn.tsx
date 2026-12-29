'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithGoogle } from '@/lib/auth';
import { safeNext } from '@/lib/safeNext';
import supabase from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import Doodle from '@/components/coretan/Doodle';
import ModeSwitch from '@/components/layout/ModeSwitch';
import { siteFont } from '@/lib/siteFont';

const goalAfterLogin = () => safeNext(new URLSearchParams(window.location.search).get('next'));

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('error');
    if (code) {
      setError(
        code === 'access_denied'
          ? 'Login dibatalkan. Tekan tombol di bawah untuk mencoba lagi.'
          : 'Login belum berhasil. Silakan coba lagi.'
      );
    }
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        router.replace(goalAfterLogin());
      }
    };
    checkUser();
  }, [router]);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await signInWithGoogle(goalAfterLogin());
      if (error) {
        setError(error || 'Gagal login dengan Google.');
        setIsLoading(false);
      }
    } catch {
      setError('Terjadi kesalahan saat login dengan Google.');
      setIsLoading(false);
    }
  };

  return (
    <div className={`${siteFont} kertas-polos flex min-h-dvh flex-col`}>
      <header className='mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3 sm:px-8 xl:px-0'>
        <Link href='/' className='flex min-h-11 items-center'>
          <img src='/janjiKitaPutih.webp' alt='JanjiKita, ke beranda' width={2000} height={917} className='logo h-10 w-auto' />
        </Link>
        <ModeSwitch />
      </header>

      <main className='flex flex-1 items-center justify-center px-5 pb-24 pt-8'>
        <div className='relative w-full max-w-md'>
          <div aria-hidden='true' className='absolute inset-0 translate-y-2 rotate-2 border-2 border-(--tinta)/50 bg-(--lembar)' />
          <div className='relative -rotate-1 border-2 border-(--tinta) bg-(--lembar) p-7 sm:p-10'>
            <h1 className='judul text-5xl leading-none sm:text-6xl'>
              Masuk dulu, <span className='relative inline-block'>yuk<Doodle name='sorak' className='absolute -right-9 -top-4 h-8 w-9 text-pink-600' /></span>
            </h1>
            <p className='mt-5 text-lg leading-relaxed text-(--redup)'>
              Biar undangan dan daftar tamumu tersimpan. Baru pertama kali? Akunnya langsung jadi, nggak perlu isi apa-apa lagi.
            </p>

            {error && <p role='alert' className='mt-5 coret bg-(--kertas) p-4 font-medium text-pink-700'>{error}</p>}

            <button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className='mt-7 flex min-h-14 w-full items-center justify-center gap-3 tombol bg-[#fff] px-3 text-base whitespace-nowrap sm:text-lg font-semibold text-[#1d2b6b] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'
            >
              {isLoading ? <Loader2 className='h-5 w-5 animate-spin' /> : (
                <svg className='w-5 h-5' viewBox='0 0 24 24'>
                  <path fill='#4285F4' d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z' />
                  <path fill='#34A853' d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z' />
                  <path fill='#FBBC05' d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z' />
                  <path fill='#EA4335' d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z' />
                </svg>
              )}
              {isLoading ? 'Sebentar…' : 'Lanjut dengan Google'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
