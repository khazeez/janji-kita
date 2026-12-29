// app/dashboard/layout.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Palette,
  CreditCard,
  Users,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Loader2,
  MessageCircle,
  ClipboardList,
} from 'lucide-react';
import { toast } from 'sonner';
import supabase from '@/lib/supabase/client';
import ModeSwitch from '@/components/layout/ModeSwitch';
import { appFont } from '@/lib/siteFont';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get user data
  useEffect(() => {
    const getUserData = async () => {
      setLoading(true);
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        console.error('Error fetching session:', error);
        setUser(null);
      } else {
        setUser(session?.user || null);
      }
      setLoading(false);
    };

    getUserData();
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      const here = window.location.pathname + window.location.search;
      router.replace(`/sign-in?next=${encodeURIComponent(here)}`);
    }
  }, [loading, user, router]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Tombol profil punya toggle sendiri; tanpa ini klik kedua malah membuka lagi
      if ((event.target as Element).closest?.('[data-profile-toggle]')) return;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProfileDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProfileDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error logging out:', error);
        toast.error('Gagal logout. Silakan coba lagi.');
      } else {
        router.replace('/sign-in');
      }
    } catch (err) {
      console.error('Logout error:', err);
      toast.error('Terjadi kesalahan saat logout.');
    }
  };

  const getFirstName = () => {
    if (!user) return 'User';
    const fullName =
      user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
    return fullName.split(' ')[0];
  };

  // `also`: halaman lain yang masih bagian dari menu ini
  const menuItems = [
    { label: 'Undangan', icon: LayoutDashboard, href: '/dashboard', also: [] },
    { label: 'Tamu', icon: Users, href: '/dashboard/guests', also: ['/dashboard/attendance'] },
    { label: 'Planner', icon: ClipboardList, href: '/dashboard/planner', also: [] },
    { label: 'Tema', icon: Palette, href: '/dashboard/catalogue', also: ['/dashboard/favorite'] },
    { label: 'Transaksi', icon: CreditCard, href: '/dashboard/transaction', also: [] },
  ];
  const isActiveMenu = (item: (typeof menuItems)[number]) =>
    pathname === item.href ||
    (item.href !== '/dashboard' && pathname.startsWith(`${item.href}/`)) ||
    item.also.some((path) => pathname.startsWith(path));

  if (loading) {
    return (
      <div className={`${appFont} flex min-h-dvh items-center justify-center bg-gray-900`}>
        <Loader2 aria-label='Memuat dashboard' className='w-8 h-8 text-pink-500 animate-spin' />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className={`${appFont} flex h-dvh flex-col overflow-hidden bg-gray-900 text-white`}>
      {/* Header Desktop & Mobile */}
      <header className='border-b-2 border-(--tinta) bg-gray-900 flex-shrink-0 relative'>
        {/* Mobile row: logo + account */}
        <div className='flex items-center justify-between px-4 py-3 lg:hidden'>
          <Link className='flex min-h-11 flex-shrink-0 items-center' href='/'>
            <img src='/janjiKitaPutih.webp' alt='JanjiKita' width={2000} height={917} className='logo h-10 w-auto' />
          </Link>
          <div className='relative flex items-center gap-1'>
            <ModeSwitch />
            <button
              data-profile-toggle
              aria-label='Menu profil'
              aria-expanded={profileDropdownOpen}
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className='flex items-center gap-2 px-3 min-h-11 rounded-xl bg-gray-700 hover:bg-gray-600 transition-all border border-gray-600'
            >
              <div className='w-7 h-7 rounded-full bg-pink-600 flex items-center justify-center text-xs font-bold'>
                {getFirstName()[0]}
              </div>
              <ChevronDown size={14} className={`text-gray-400 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Desktop row: logo + nav + account */}
        <div className='hidden lg:flex items-center justify-between px-8 py-3'>
          <Link className='flex min-h-11 flex-shrink-0 items-center' href='/'>
            <img src='/janjiKitaPutih.webp' alt='JanjiKita' width={2000} height={917} className='logo h-10 w-auto' />
          </Link>
          <nav aria-label='Menu utama' className='flex items-center gap-1'>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = isActiveMenu(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-colors text-sm font-medium ${
                    isActive
                      ? 'bg-pink-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className='relative flex flex-shrink-0 items-center gap-1'>
            <ModeSwitch />
            <button
              data-profile-toggle
              aria-label='Menu profil'
              aria-expanded={profileDropdownOpen}
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className='flex items-center gap-2 px-3 min-h-11 rounded-xl bg-gray-700 hover:bg-gray-600 transition-all border border-gray-600'
            >
              <div className='w-7 h-7 rounded-full bg-pink-600 flex items-center justify-center text-xs font-bold'>
                {getFirstName()[0]}
              </div>
              <div className='hidden sm:block text-left'>
                <p className='text-sm font-medium text-white leading-tight'>{getFirstName()}</p>
                <p className='text-xs text-gray-400 leading-tight truncate max-w-[160px]'>{user?.email}</p>
              </div>
              <ChevronDown size={14} className={`text-gray-400 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Profile Dropdown */}
        {profileDropdownOpen && (
          <div
            ref={dropdownRef}
            className='absolute right-4 lg:right-6 top-full mt-1 w-56 bg-gray-800 border border-gray-700 rounded-2xl shadow-2xl py-2 z-50'
          >
            <div className='px-4 py-3 border-b border-gray-700'>
              <p className='text-sm font-medium text-white'>{user?.user_metadata?.full_name || 'User'}</p>
              <p className='text-xs text-gray-400 truncate'>{user?.email}</p>
            </div>
            <a
              href='https://wa.me/6282123436617'
              target='_blank'
              rel='noopener noreferrer'
              className='flex items-center gap-3 px-4 py-3 text-gray-200 hover:bg-gray-700 transition-colors text-sm'
            >
              <MessageCircle size={16} />
              Bantuan WhatsApp
            </a>
            <button
              onClick={handleLogout}
              className='w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-gray-700 transition-colors text-sm'
            >
              <LogOut size={16} />
              Keluar
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className='flex-1 overflow-y-auto'>
        <div className='w-full max-w-6xl mx-auto px-4 lg:px-8 py-6 lg:py-8'>{children}</div>
      </main>

      {/* Bottom Nav Mobile */}
      <nav aria-label='Menu utama' className='lg:hidden flex-shrink-0 border-t-2 border-(--tinta) bg-gray-900 px-2 pb-[env(safe-area-inset-bottom)] z-40'>
        <div className='grid grid-cols-5'>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = isActiveMenu(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-1 min-h-16 text-xs ${
                  isActive ? 'text-pink-400 font-semibold' : 'text-gray-300'
                }`}
              >
                <Icon size={22} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

    </div>
  );
}
