// app/dashboard/catalogue/page.tsx
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { Search, X, Heart, Loader2 } from 'lucide-react';
import { useCurrentUser, useFavorites, useProducts, toggleFavoriteProduct } from '@/hooks/useData';

export default function DashboardCatalogue() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const { data: favorites = [] } = useFavorites(user?.id);
  const { data: allProducts, error, isLoading: loading, mutate } = useProducts();
  const [selectedSegment, setSelectedSegment] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const favoriteIds = new Set(favorites.map((f: any) => f.PRODUCT?.PRODUCT_ID || f.productId).filter(Boolean));

  // Tema dimuat sekali lalu disaring di sini, jadi ganti filter tidak memicu loading lagi
  // Kategori diambil dari data, jadi tidak ada filter yang selalu kosong
  const segments = ['All', ...new Set((allProducts || []).map((p) => p.segmentation).filter(Boolean))];
  const query = searchQuery.trim().toLowerCase();
  const products = (allProducts || []).filter(
    (p) =>
      (selectedSegment === 'All' || p.segmentation === selectedSegment) &&
      [p.productName, p.segmentation, p.productType].some((text) => (text || '').toLowerCase().includes(query))
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const handleToggleFavorite = async (productId: string) => {
    if (!user) {
      router.push('/sign-in');
      return;
    }
    if (togglingId) return;
    setTogglingId(productId);
    const isFavorite = favoriteIds.has(productId);
    try {
      await toggleFavoriteProduct(user.id, productId, isFavorite);
    } catch {
      toast.error('Favorit gagal disimpan. Silakan coba lagi.');
    } finally {
      setTogglingId(null);
    }
  };

  const clearSearch = () => setSearchQuery('');

  const getTierColor = (tier: string) => {
    switch (tier?.toLowerCase()) {
      case 'platinum':
        return 'bg-gradient-to-r from-slate-300 to-slate-500 text-white';
      case 'gold':
        return 'bg-gradient-to-r from-amber-400 to-yellow-600 text-white';
      case 'silver':
        return 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-900';
      case 'bronze':
        return 'bg-gradient-to-r from-orange-400 to-amber-600 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-white">Pilih tema</h1>
          <p className="text-gray-400 text-sm mt-1">Buka tema untuk melihat contohnya di acara Anda.</p>
        </div>
        <Link
          href="/dashboard/favorite"
          className="flex items-center gap-2 min-h-11 px-4 rounded-xl border border-gray-600 hover:border-pink-500 text-sm font-semibold whitespace-nowrap transition-colors"
        >
          <Heart className="w-4 h-4 text-pink-400" /> Favorit ({favorites.length})
        </Link>
      </div>

      {/* Filters & Search */}
      <div>
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Cari tema"
              aria-label="Cari tema"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-10 min-h-11 text-sm bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-0 top-0 w-11 h-11 flex items-center justify-center text-gray-300 hover:text-pink-400 transition-colors"
                aria-label="Hapus pencarian"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Segment Filter */}
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {segments.map((segment) => (
              <button
                key={segment}
                onClick={() => setSelectedSegment(segment)}
                aria-pressed={selectedSegment === segment}
                className={`min-h-11 px-4 rounded-xl capitalize text-sm font-medium transition-all duration-300 ${
                  selectedSegment === segment
                    ? 'bg-pink-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700 border border-gray-700'
                }`}
              >
                {segment === 'All' ? 'Semua' : segment}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Catalogue Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
          <p className="text-gray-400 animate-pulse">Memuat koleksi tema...</p>
        </div>
      ) : error && !allProducts ? (
        <LoadError message="Tema gagal dimuat." onRetry={() => mutate()} />
      ) : products.length === 0 ? (
        <div className="bg-gray-800 border border-dashed border-gray-700 rounded-3xl p-12 text-center">
          <div className="bg-gray-800 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-300 mb-1">
            Tidak ada tema yang cocok
          </h3>
          <p className="text-gray-400 text-sm mb-4">Coba kata kunci atau kategori lain.</p>
          <button
            onClick={() => { setSelectedSegment('All'); clearSearch(); }}
            className="text-pink-500 hover:text-pink-400 font-medium text-sm underline underline-offset-4"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {products.map((item) => (
            <div
              key={item.productId}
              className="group relative bg-gray-800 border border-gray-700 rounded-2xl overflow-hidden hover:border-pink-500/50 transition-colors"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/5] overflow-hidden">
                <ThemeCover src={item.coverImage} name={item.productName} />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                {/* Segment Tag */}
                <div className="absolute top-3 left-3">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg shadow-lg uppercase tracking-wider ${getTierColor(item.tier)}`}>
                    {item.segmentation}
                  </span>
                </div>

                {/* Favorite Button */}
                <div className="absolute top-2 right-2 z-10">
                  <button
                    onClick={() => handleToggleFavorite(item.productId)}
                    aria-label={favoriteIds.has(item.productId) ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                    disabled={togglingId === item.productId}
                    className={`w-11 h-11 flex items-center justify-center rounded-xl border transition-all ${
                      favoriteIds.has(item.productId)
                        ? 'bg-pink-600 border-pink-500 text-white'
                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:bg-pink-600 hover:border-pink-500 hover:text-white'
                    }`}
                  >
                    {togglingId === item.productId ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Heart className={`w-4 h-4 ${favoriteIds.has(item.productId) ? 'fill-current' : ''}`} />
                    )}
                  </button>
                </div>

              </div>

              {/* Info Container */}
              <div className="p-3 sm:p-4 space-y-1">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-bold text-white group-hover:text-pink-400 transition-colors line-clamp-1">
                    {/* after: seluruh kartu bisa diklik */}
                    <Link href={`/dashboard/catalogue/${encodeURIComponent(item.productName)}`} className="after:absolute after:inset-0">
                      {item.productName}
                    </Link>
                  </h3>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-2">
                  <span className="text-xs text-gray-400">Mulai dari</span>
                  <span className="text-pink-400 font-bold">
                    {formatPrice(item.basePriceNoPhoto)}
                  </span>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}
