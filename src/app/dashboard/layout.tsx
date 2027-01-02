'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { ClipboardList, Coins, Globe, House, LayoutTemplate, Loader2, Menu, MessagesSquare, PanelLeftClose, PanelLeftOpen, PanelsTopLeft, Plus, Receipt, Settings, Users, type LucideIcon } from 'lucide-react';
import { Avatar } from '@/components/dashboard/Lencana';
import ModeSwitch from '@/components/layout/ModeSwitch';
import { useAkun, useCurrentUser } from '@/hooks/useData';
import { appFont } from '@/lib/appFont';
import { NAMA_TINGKAT } from '@/lib/tingkat';

interface Menu { label: string; icon: LucideIcon; href: string; also?: string[] }
const BERANDA: Menu = { label: 'Beranda', icon: House, href: '/dashboard' };
const DESAIN: Menu = { label: 'Desain saya', icon: PanelsTopLeft, href: '/dashboard/designs' };
const TEMPLATE: Menu = { label: 'Template', icon: LayoutTemplate, href: '/dashboard/catalogue', also: ['/dashboard/favorite'] };
const KUNCI_CIUT = 'janjikita-sidebar';
/** Di bawah, dekat akun, bersama sisa kreditnya */
const KREDIT: Menu = { label: 'Sisa kredit', icon: Coins, href: '/dashboard/credits' };
const TRANSAKSI: Menu = { label: 'Transaksi', icon: Receipt, href: '/dashboard/transaction' };
const AKUN: Menu = { label: 'Akun dan pengaturan', icon: Settings, href: '/dashboard/settings' };
const KELOMPOK: [string, Menu[]][] = [
  ['Studio', [
    BERANDA, DESAIN, TEMPLATE,
    { label: 'Undangan aktif', icon: Globe, href: '/dashboard/published' },
  ]],
  ['Acara', [
    { label: 'Tamu', icon: Users, href: '/dashboard/guests' },
    { label: 'Ucapan', icon: MessagesSquare, href: '/dashboard/attendance' },
    { label: 'Planner', icon: ClipboardList, href: '/dashboard/planner' },
  ]],
];
/** Di HP, yang sudah ada di bar bawah tidak diulang */
const LACI = KELOMPOK.map(([nama, isi]): [string, Menu[]] => [nama, isi.filter((m) => ![BERANDA, DESAIN, TEMPLATE].includes(m))]);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isLoading } = useCurrentUser();
  const { data: akun } = useAkun(!!user);
  const laci = useRef<HTMLDialogElement>(null);
  // Sidebar baru digambar setelah akunnya dimuat di browser, jadi pilihan tersimpan boleh langsung dibaca
  const [ciut, setCiut] = useState(() => {
    try { return localStorage.getItem(KUNCI_CIUT) === 'ciut'; } catch { return false; }
  });
  const gantiCiut = () => {
    setCiut(!ciut);
    try { localStorage.setItem(KUNCI_CIUT, ciut ? 'buka' : 'ciut'); } catch {}
  };

  useEffect(() => {
    if (!isLoading && !user) router.replace(`/sign-in?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
  }, [isLoading, user, router]);
  useEffect(() => laci.current?.close(), [pathname]);

  const aktif = (m: Menu) => pathname === m.href || (m.href !== '/dashboard' && pathname.startsWith(`${m.href}/`)) || !!m.also?.some((p) => pathname.startsWith(p));
  if (!user) {
    return isLoading ? <div className={`${appFont} flex min-h-dvh items-center justify-center bg-gray-900`}><Loader2 aria-label='Memuat dashboard' className='h-8 w-8 animate-spin text-pink-500' /></div> : null;
  }

  const butir = 'flex min-h-11 w-full items-center gap-3 whitespace-nowrap rounded-lg px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pink-600';
  const gaya = (m: Menu) => `${butir} ${aktif(m) ? 'bg-(--sage-muda) font-semibold' : 'text-gray-300 hover:bg-gray-700'}`;
  // Saat diciutkan tinggal ikonnya; namanya tetap dibacakan dan muncul saat ditunjuk
  const daftar = (c: boolean, kelompok = KELOMPOK) => kelompok.map(([nama, isi], i) => (
    <div key={nama} className={i ? (c ? 'mt-2 border-t border-(--garis) pt-2' : 'mt-5') : ''}>
      {!c && <p className='mb-1 px-3 text-xs text-gray-400'>{nama}</p>}
      <ul>
        {isi.map((m) => <li key={m.href}><Link href={m.href} title={c ? m.label : undefined} aria-current={aktif(m) ? 'page' : undefined} className={gaya(m)}><m.icon size={18} aria-hidden='true' className='flex-shrink-0' /> <span className={c ? 'sr-only' : ''}>{m.label}</span></Link></li>)}
      </ul>
    </div>
  ));
  const nama = String(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Akun');
  const sisa = akun ? akun.kredit.gratis + akun.kredit.berbayar : '…';
  const akunku = (c: boolean) => (
    <div className='space-y-1'>
      <Link href={KREDIT.href} title={c ? `${KREDIT.label}: ${sisa}` : undefined} aria-current={aktif(KREDIT) ? 'page' : undefined} className={`${gaya(KREDIT)} ${c ? 'flex-col justify-center gap-0! px-0! py-1.5' : ''}`}>
        <KREDIT.icon size={18} aria-hidden='true' className='flex-shrink-0' /> <span className={c ? 'sr-only' : ''}>{KREDIT.label}</span>
        <span className={`font-semibold tabular-nums text-white ${c ? 'text-xs' : 'ml-auto'}`}>{sisa}</span>
      </Link>
      <Link href={TRANSAKSI.href} title={c ? TRANSAKSI.label : undefined} aria-current={aktif(TRANSAKSI) ? 'page' : undefined} className={gaya(TRANSAKSI)}><TRANSAKSI.icon size={18} aria-hidden='true' className='flex-shrink-0' /> <span className={c ? 'sr-only' : ''}>{TRANSAKSI.label}</span></Link>
      <Link href={AKUN.href} title={c ? AKUN.label : undefined} aria-label={`${AKUN.label}, ${nama}`} aria-current={aktif(AKUN) ? 'page' : undefined} className={`${gaya(AKUN)} min-h-14 ${c ? 'justify-center px-0!' : 'px-2!'}`}>
        <Avatar nama={nama} foto={user.user_metadata?.avatar_url} />
        {!c && <><span className='min-w-0 flex-1 leading-snug'><span className='block truncate font-semibold text-white'>{nama}</span><span className='block truncate text-xs font-normal text-gray-400'>{akun ? NAMA_TINGKAT[akun.tingkat] : 'Memuat…'}</span></span><Settings size={18} aria-hidden='true' className='mr-1 flex-shrink-0' /></>}
      </Link>
    </div>
  );
  const logo = <Link className='flex min-h-11 items-center' href='/'><img src='/janjiKitaPutih.webp' alt='JanjiKita' width={2000} height={917} className='logo h-9 w-auto' /></Link>;
  const Lipat = ciut ? PanelLeftOpen : PanelLeftClose;
  const namaLipat = ciut ? 'Buka sidebar' : 'Tutup sidebar';
  const bawah = 'flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 text-xs';

  return (
    <div className={`${appFont} flex h-dvh flex-col overflow-hidden bg-gray-900 text-white lg:flex-row`}>
      <aside className={`hidden flex-shrink-0 flex-col border-r border-(--garis) transition-[width] duration-200 lg:flex ${ciut ? 'w-[4.25rem]' : 'w-60'}`}>
        <div className='flex items-center px-3 py-4'>
          {!ciut && <><div className='mr-auto pl-3'>{logo}</div><ModeSwitch /></>}
          <button type='button' onClick={gantiCiut} aria-label={namaLipat} title={namaLipat} aria-expanded={!ciut} className='flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg text-gray-300 hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-pink-600'><Lipat size={20} aria-hidden='true' /></button>
        </div>
        <nav aria-label='Menu utama' className='min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-4'>{daftar(ciut)}</nav>
        <div className='border-t border-(--garis) p-3'>{akunku(ciut)}</div>
      </aside>

      <header className='flex flex-shrink-0 items-center justify-between border-b border-(--garis) px-4 py-1.5 lg:hidden'>{logo}<ModeSwitch /></header>

      <main className='min-h-0 flex-1 overflow-y-auto'>
        <div className='mx-auto w-full max-w-6xl px-4 py-6 lg:px-10 lg:py-10'>{children}</div>
      </main>

      <nav aria-label='Menu utama' className='z-40 grid flex-shrink-0 grid-cols-5 border-t border-(--garis) bg-gray-900 px-1 pb-[env(safe-area-inset-bottom)] lg:hidden'>
        {[BERANDA, DESAIN, { label: 'Buat', icon: Plus, href: '/create' }, TEMPLATE].map((m) => (
          <Link key={m.href} href={m.href} aria-current={aktif(m) ? 'page' : undefined} className={`${bawah} ${aktif(m) ? 'font-semibold text-pink-400' : 'text-gray-300'}`}>
            {m.href === '/create' ? <span className='flex h-7 w-10 items-center justify-center rounded-lg bg-pink-600'><Plus size={20} aria-hidden='true' /></span> : <m.icon size={22} aria-hidden='true' />}
            {m === DESAIN ? 'Desain' : m.label}
          </Link>
        ))}
        <button onClick={() => laci.current?.showModal()} className={`${bawah} text-gray-300`}><Menu size={22} aria-hidden='true' /> Lainnya</button>
      </nav>
      {/* Klik di luar isinya menutup laci */}
      <dialog ref={laci} aria-label='Menu lainnya' onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} className='mx-0 mb-0 mt-auto max-h-[80dvh] w-full max-w-none rounded-t-2xl bg-(--lembar) text-white backdrop:bg-black/50 lg:hidden'>
        <div className='px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-5'>{daftar(false, LACI)}<div className='mt-4 border-t border-(--garis) pt-3'>{akunku(false)}</div></div>
      </dialog>
    </div>
  );
}
