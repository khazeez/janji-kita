'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, LogOut } from 'lucide-react';
import { mutate } from 'swr';
import { toast } from 'sonner';
import ModeSwitch from '@/components/layout/ModeSwitch';
import { Avatar } from '@/components/dashboard/Lencana';
import PaketAkun from '@/components/dashboard/PaketAkun';
import { useDesain } from '@/components/dashboard/useDesain';
import { field, primaryButton, rows, secondaryButton } from '@/components/layout/dashboard-ui/styles';
import { invitationState } from '@/lib/invitationState';
import supabase from '@/lib/supabase/client';

export default function Pengaturan() {
  const { user, desain } = useDesain();
  const [nama, setNama] = useState<string>();
  const [proses, setProses] = useState(false);
  const [keluar, setKeluar] = useState(false);
  const router = useRouter();
  const asli = String(user?.user_metadata?.full_name || '');
  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    setProses(true);
    const { error } = await supabase.auth.updateUser({ data: { full_name: nama!.trim() } });
    setProses(false);
    if (error) return void toast.error('Nama gagal disimpan. Coba lagi.');
    mutate('current-user');
    setNama(undefined);
    toast.success('Nama disimpan');
  };
  const logout = async () => {
    setKeluar(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setKeluar(false);
      return void toast.error('Gagal keluar. Coba lagi.');
    }
    router.replace('/sign-in');
    // Data akun ini jangan sampai terlihat oleh akun berikutnya di perangkat yang sama
    mutate(() => true, undefined, { revalidate: false });
  };
  const tampil = asli || user?.email?.split('@')[0] || 'Akun';
  return (
    <div>
      <h1>Akun dan pengaturan</h1>
      <div className='mt-8 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]'>
      <section aria-label='Profil'>
        <div className='flex items-center gap-4'>
          <Avatar nama={tampil} foto={user?.user_metadata?.avatar_url} className='h-16 w-16 text-2xl' />
          <div className='min-w-0'><p className='judul truncate text-2xl'>{tampil}</p><p className='truncate text-sm text-gray-400'>{user?.email}</p></div>
        </div>
      <form onSubmit={simpan} className='mb-6 mt-8'>
        <label htmlFor='nama-akun' className='mb-2 block text-sm font-medium'>Nama</label>
        <div className='flex gap-2'>
          <input id='nama-akun' value={nama ?? asli} maxLength={100} autoComplete='name' onChange={(e) => setNama(e.target.value)} className={`${field} min-w-0 flex-1`} />
          <button disabled={proses || !nama?.trim() || nama.trim() === asli} className={primaryButton}>{proses ? 'Menyimpan…' : 'Simpan'}</button>
        </div>
      </form>
      <dl className={rows}>
        <div className='flex min-h-16 items-center justify-between gap-4'><dt>Terang atau gelap</dt><dd><ModeSwitch /></dd></div>
        <div className='flex min-h-16 items-center justify-between gap-4'><dt>Bantuan</dt><dd><a href='https://wa.me/6282123436617' target='_blank' rel='noopener noreferrer' className='flex min-h-11 items-center font-semibold text-pink-400'>Tanya lewat WhatsApp</a></dd></div>
      </dl>
      <button onClick={logout} disabled={keluar} className={`${secondaryButton} mt-6 w-full sm:w-fit`}>{keluar ? <Loader2 size={18} className='animate-spin' /> : <LogOut size={18} aria-hidden='true' />} Keluar</button>
      </section>
      <section id='paket' aria-labelledby='judul-paket' className='scroll-mt-6'>
        <h2 id='judul-paket' className='mb-1 text-sm text-gray-400'>Paket akunmu</h2>
        <PaketAkun undanganAktif={desain?.filter((d) => invitationState(d) === 'active').length} />
      </section>
      </div>
    </div>
  );
}
