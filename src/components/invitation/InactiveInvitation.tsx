import Link from 'next/link';
import { siteFont } from '@/lib/siteFont';

const TEXT = {
  draft: {
    guest: ['Undangannya', 'belum dibuka', 'Yang punya acara masih menyiapkannya. Coba buka lagi nanti, ya.'],
    host: ['Undanganmu', 'belum aktif', 'Tamu belum bisa melihat isinya. Aktifkan dulu, lalu link ini siap disebar.'],
  },
  expired: {
    guest: ['Undangannya', 'sudah ditutup', 'Masa tayangnya sudah selesai. Kalau masih perlu infonya, hubungi yang mengundang.'],
    host: ['Masa aktifnya', 'sudah habis', 'Isinya masih tersimpan. Perpanjang, dan link yang sama langsung terbuka lagi.'],
  },
};

const main = 'inline-flex min-h-12 items-center tombol bg-pink-600 px-6 font-semibold text-white hover:bg-pink-700';
const second = 'inline-flex min-h-12 items-center px-2 font-semibold text-pink-700 underline underline-offset-4';

/** Pengganti undangan yang belum dibayar atau habis masa aktifnya. Isi undangannya tidak ikut dikirim ke browser. */
export default function InactiveInvitation({ state, role, invitationId }: {
  state: 'draft' | 'expired';
  role: 'owner' | 'editor' | null;
  invitationId: string;
}) {
  const [start, mark, body] = TEXT[state][role ? 'host' : 'guest'];
  return (
    <main className={`${siteFont} kertas-polos flex min-h-dvh flex-col items-center justify-center px-5 text-center`}>
      <h1 className='judul text-balance text-4xl leading-[1.1] sm:text-6xl'>{start} <span className='stabilo'>{mark}</span></h1>
      <p className='mt-5 max-w-md text-lg leading-relaxed text-(--redup)'>{body}</p>
      <div className='mt-8 flex flex-wrap items-center justify-center gap-4'>
        {role === 'owner' && <Link href={`/dashboard?aktifkan=${invitationId}`} className={main}>{state === 'draft' ? 'Aktifkan undangan' : 'Perpanjang undangan'}</Link>}
        {role && state === 'draft' && <Link href={`/invitation/${invitationId}/preview`} className={role === 'owner' ? second : main}>Lanjut mengedit</Link>}
        {!role && <Link href='/sign-in?next=/dashboard' className={second}>Ini undanganmu? Masuk</Link>}
      </div>
    </main>
  );
}
