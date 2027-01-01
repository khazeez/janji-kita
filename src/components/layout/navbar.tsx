'use client';

import { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  CircleHelp,
  ListChecks,
  Tag,
  LogIn,
  UserPlus,
  Home,
  User,
  LayoutDashboard,
  LogOut,
  LayoutDashboardIcon
} from 'lucide-react';
import Link from 'next/link';
import ModeSwitch from './ModeSwitch';
import clsx from 'clsx';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';

// Dimuat setelah halaman tampil supaya beranda tidak menunggu pustaka Supabase
const loadSupabase = () => import('@/lib/supabase/client').then((m) => m.default);

export default function Navbar() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const navigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Tema', href: '/catalogue', icon: BookOpen },
    { name: 'Buku tamu', href: '/buku-tamu', icon: ListChecks },
    { name: 'Harga', href: '/#harga', icon: Tag },
    { name: 'FAQ', href: '/#faq', icon: CircleHelp },
  ];

  // Get user on mount
  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};

    (async () => {
      // Tanpa cookie sesi berarti belum masuk, jadi pustaka Supabase tidak perlu diunduh
      if (!/(^|; )sb-[^=]*auth-token/.test(document.cookie)) return setLoading(false);
      try {
        const supabase = await loadSupabase();
        if (cancelled) return;
        // Langsung memanggil balik dengan sesi saat ini
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user ?? null);
          setLoading(false);
        });
        unsubscribe = () => data.subscription.unsubscribe();
      } catch (error) {
        console.error('Gagal memuat sesi:', error);
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const toggleSidebar = () => setIsOpen(!isOpen);
  const closeSidebar = () => setIsOpen(false);

  const handleLogout = async () => {
    const supabase = await loadSupabase();
    await supabase.auth.signOut();
    setProfileDropdownOpen(false);
    router.push('/');
  };

  const getFirstName = () => {
    if (!user) return 'User';
    const fullName =
      user.user_metadata?.full_name || user.email?.split('@')[0] || 'User';
    return fullName.split(' ')[0];
  };

  const DonerIcon = ({ size = 70, className = '' }) => (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      className={className}
    >
      <line
        x1='4'
        y1='7'
        x2='20'
        y2='7'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
      />
      <line
        x1='4'
        y1='12'
        x2='16'
        y2='12'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
      />
      <line
        x1='4'
        y1='17'
        x2='12'
        y2='17'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
      />
    </svg>
  );

  return (
    <>
      {/* Navbar */}
      <header className='fixed top-0 left-0 w-full z-50 border-b-2 border-(--tinta) bg-(--kertas) text-(--tinta)'>
        <div className='max-w-6xl mx-auto px-5 sm:px-8 xl:px-0 py-3 flex items-center justify-between'>
          <Link
            href='/'
          >
            <img
              src='/janjiKitaPutih.webp'
              width={440}
              height={202}
              className='w-auto h-10 logo'
              alt='JanjiKita Logo'
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className='hidden md:flex items-center space-x-8 ml-20'>
            {navigation.slice(1).map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className='py-2 hover:underline underline-offset-4'
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right Side - Desktop */}
          <div className='hidden md:flex items-center space-x-1'>
            <ModeSwitch />
            {loading ? (
              // Loading state
              <div className='w-32 h-10 bg-(--tinta)/5 rounded-lg animate-pulse'></div>
            ) : user ? (
              // Logged in state
              <>
                <Link
                  href='/dashboard'
                  aria-label='Dashboard'
                  className='h-11 w-11 rounded-lg hover:bg-(--tinta)/5 transition-colors flex items-center justify-center'
                >
                  <LayoutDashboardIcon size={18} />
                  {/* Dashboard */}
                </Link>

                {/* Profile Dropdown */}
                <div className='relative'>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    aria-label='Menu profil'
                    aria-expanded={profileDropdownOpen}
                    className='flex items-center gap-2 hover:bg-(--tinta)/5 rounded-lg px-2 py-2 transition-colors'
                  >
                    {user.user_metadata?.avatar_url ? (
                      <img
                        src={user.user_metadata.avatar_url}
                        alt='Avatar'
                        className='w-9 h-9 rounded-full border-2 border-pink-500'
                      />
                    ) : (
                      <div className='w-9 h-9 rounded-full border-2 border-pink-500 bg-gray-700 flex items-center justify-center'>
                        <User className='text-gray-300' size={18} />
                      </div>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {profileDropdownOpen && (
                    <>
                      <div
                        className='fixed inset-0 z-10'
                        onClick={() => setProfileDropdownOpen(false)}
                      />
                      <div className='absolute right-0 mt-2 w-56 bg-(--lembar) border border-(--garis) z-20 rounded-lg shadow-lg py-2'>
                        <div className='px-4 py-3 border-b border-(--garis)'>
                          <p className='font-medium text-sm truncate'>
                            {user.user_metadata?.full_name || 'User'}
                          </p>
                          <p className='text-(--redup) text-xs truncate'>
                            {user.email}
                          </p>
                        </div>
                      
                        <button
                          onClick={handleLogout}
                          className='w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-500/10 transition-colors'
                        >
                          <LogOut size={18} />
                          <span className='text-sm'>Logout</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              // Not logged in state
              <>
                <Link
                  href='/sign-in'
                  className='px-5 py-2.5 font-medium hover:underline underline-offset-4'
                >
                  Masuk
                </Link>
                <Link
                  href='/create'
                  className='px-5 py-2.5 tombol bg-pink-600 text-white hover:bg-pink-700 font-semibold'
                >
                  Coba gratis
                </Link>
              </>
            )}
          </div>

          {/* Hamburger Button (Mobile) */}
          <ModeSwitch className='ml-auto mr-1 md:hidden' />
          <button
            className='md:hidden flex h-11 w-11 items-center justify-center -mr-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 hover:text-pink-600 transition-colors duration-200'
            onClick={toggleSidebar}
            aria-label={isOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={isOpen}
          >
            {isOpen ? (
              <X className='w-6 h-6' />
            ) : (
              <DonerIcon className='w-6 h-6' />
            )}
          </button>
        </div>
      </header>

      {/* Sidebar Overlay + Content (Mobile) */}
      <div
        className={clsx(
          'fixed inset-0 z-40 md:hidden transition-all duration-300 ease-in-out',
          isOpen
            ? 'visible opacity-100'
            : 'invisible opacity-0 pointer-events-none'
        )}
      >
        {/* Overlay Background */}
        <div
          className='absolute inset-0 bg-black/70 backdrop-blur-sm'
          onClick={closeSidebar}
        />

        {/* Sidebar */}
        <div
          className={clsx(
            'absolute top-0 left-0 h-full w-80 max-w-[85vw] bg-(--kertas) text-(--tinta) shadow-2xl transition-transform duration-300 ease-in-out',
            isOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {/* Sidebar Header */}
          <div className='flex items-center justify-between p-6 border-b border-(--garis)'>
            <Link
              href='/'
              onClick={closeSidebar}
              className='font-bold text-2xl text-(--tinta)'
            >
              Janji<span className='text-pink-500'>Kita</span>
            </Link>
            <button
              className='text-(--redup) hover:text-(--tinta) transition-colors duration-200 p-1'
              onClick={closeSidebar}
              aria-label='Close Menu'
            >
              <X className='w-6 h-6' />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className='flex flex-col p-6'>
            <div className='space-y-2'>
              {navigation.map((item) => {
                const IconComponent = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={closeSidebar}
                    className='relative group flex items-center space-x-4 p-3 rounded-xl hover:bg-(--tinta)/5 hover:text-pink-600 transition-all duration-200 overflow-hidden'
                  >
                    <IconComponent className='w-5 h-5 text-(--redup) group-hover:text-pink-500 transition-colors duration-200' />
                    <span className='font-medium'>{item.name}</span>
                    <span className='absolute bottom-2 left-3 w-0 h-0.5 bg-gradient-to-r from-pink-400 to-pink-600 group-hover:w-[calc(100%-24px)] transition-all duration-300 ease-out'></span>
                  </Link>
                );
              })}
            </div>

            <div className='my-6 border-t border-(--garis)'></div>

            {/* Auth Section - Mobile */}
            {loading ? (
              <div className='space-y-3'>
                <div className='h-12 bg-(--tinta)/5 rounded-xl animate-pulse'></div>
                <div className='h-12 bg-(--tinta)/5 rounded-xl animate-pulse'></div>
              </div>
            ) : user ? (
              // Logged in state - Mobile
              <div className='space-y-3'>
                {/* User Info */}
                <div className='flex items-center space-x-3 p-3 bg-(--lembar) rounded-xl'>
                  {user.user_metadata?.avatar_url ? (
                    <img
                      src={user.user_metadata.avatar_url}
                      alt='Avatar'
                      className='w-10 h-10 rounded-full border-2 border-pink-500'
                    />
                  ) : (
                    <div className='w-10 h-10 rounded-full border-2 border-pink-500 bg-gray-200 flex items-center justify-center'>
                      <User className='text-(--redup)' size={20} />
                    </div>
                  )}
                  <div className='flex-1 min-w-0'>
                    <p className='text-sm font-medium text-(--tinta) truncate'>
                      {user.user_metadata?.full_name || 'User'}
                    </p>
                    <p className='text-xs text-(--redup) truncate'>
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href='/dashboard'
                  onClick={closeSidebar}
                  className='flex items-center space-x-4 p-3 bg-pink-600 text-white rounded-xl hover:bg-pink-700 transition-all duration-200 shadow-lg group'
                >
                  <LayoutDashboard className='w-5 h-5' />
                  <span className='font-medium'>Dashboard</span>
                </Link>

                <button
                  onClick={() => {
                    handleLogout();
                    closeSidebar();
                  }}
                  className='w-full flex items-center space-x-4 p-3 border border-red-200 text-red-600 rounded-xl hover:bg-red-500/10 transition-all duration-200'
                >
                  <LogOut className='w-5 h-5' />
                  <span className='font-medium'>Logout</span>
                </button>
              </div>
            ) : (
              // Not logged in state - Mobile
              <div className='space-y-3'>
                <Link
                  href='/sign-in'
                  onClick={closeSidebar}
                  className='relative group flex items-center space-x-4 p-3 rounded-xl hover:bg-(--tinta)/5 transition-all duration-200 overflow-hidden w-full text-left'
                >
                  <LogIn className='w-5 h-5 text-(--redup) group-hover:text-(--redup) transition-colors duration-200' />
                  <span className='font-medium'>Masuk</span>
                  <span className='absolute bottom-2 left-3 w-0 h-0.5 bg-gradient-to-r from-gray-400 to-gray-600 group-hover:w-[calc(100%-24px)] transition-all duration-300 ease-out'></span>
                </Link>

                <Link
                  href='/create'
                  onClick={closeSidebar}
                  className='flex items-center space-x-4 p-3 bg-pink-600 text-white rounded-xl hover:bg-pink-700 transition-all duration-200 shadow-lg group'
                >
                  <UserPlus className='w-5 h-5 text-white transition-colors duration-200' />
                  <span className='font-medium'>Daftar</span>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </>
  );
}
