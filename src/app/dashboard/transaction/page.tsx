'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { usePayment } from '@/hooks/usePayment';
import { useCurrentUser, useUserInvitations } from '@/hooks/useData';
import { isTier, PACKAGES } from '@/lib/packages';
import { AlertCircle, AlertTriangle, CheckCircle, Clock, Loader2, Receipt, RefreshCw, Search, XCircle } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { chip, field, panel, primaryButton, secondaryButton } from '@/components/layout/dashboard-ui/styles';
import { invitationTitle } from '@/lib/invitation';
import { formatPrice } from '@/lib/price';

interface TransactionData {
  TRANSACTION_ID: string;
  USER_ID: string;
  INVITATION_ID: string;
  PRODUCT_ID: string;
  PROMO_ID: string | null;
  ORIGINAL_AMOUNT: number;
  DISCOUNT_AMOUNT: number;
  FINAL_AMOUNT: number;
  PAYMENT_STATUS: string;
  PAYMENT_METHOD: string | null;
  GATEWAY_ORDER_ID: string;
  PACKAGE_TIER: string | null;
  GATEWAY_TRANSACTION_ID: string | null;
  PAYMENT_PROOF_URL: string | null;
  PAID_AT: string | null;
  CANCELLED_AT: string | null;
  REFUNDED_AT: string | null;
  EXPIRED_AT: string | null;
  CREATED_AT: string;
  UPDATED_AT: string;
  PRODUCT: { PRODUCT_NAME: string } | null;
}

/** Tagihan yang masih terbuka: halaman bayarnya bisa dibuka lagi */
const isOpen = (t: TransactionData) => t.PAYMENT_STATUS === 'PENDING' || t.PAYMENT_STATUS === 'INITIATED';

export default function TransactionPage() {
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const { data: invitations } = useUserInvitations(user?.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<TransactionData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { payingId, pay } = usePayment();
  const [confirming, setConfirming] = useState<string | null>(null);

  async function loadTransactions(silent = false) {
    if (!user?.id) return;
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/transactions');
      const result = await res.json();
      if (res.status === 401) {
        setError('Sesi login tidak ditemukan. Silakan login ulang.');
        return;
      }
      if (!res.ok) {
        throw new Error(result.error || `Gagal memuat (${res.status})`);
      }
      if (result.error) {
        throw new Error(result.error);
      }
      setTransactions(result.data || []);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      setError(error instanceof Error ? error.message : 'Gagal memuat transaksi');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadTransactions();
  }, [user]);

  // Kembali dari halaman bayar: status datang dari Sumopod beberapa detik kemudian.
  // Hanya transaksi yang baru dibayar yang ditunggu, bukan tagihan lain yang belum dibayar.
  useEffect(() => {
    const orderId = new URLSearchParams(window.location.search).get('bayar');
    if (!orderId) return;
    window.history.replaceState(null, '', window.location.pathname);
    setConfirming(orderId);
  }, []);
  // Link lama masih memakai bayar=1: pakai transaksi terbaru
  const awaited = confirming === '1'
    ? transactions.reduce<TransactionData | undefined>((a, b) => (a && a.CREATED_AT > b.CREATED_AT ? a : b), undefined)
    : transactions.find((t) => t.GATEWAY_ORDER_ID === confirming);
  const awaitedStatus = awaited?.PAYMENT_STATUS;
  useEffect(() => {
    if (!confirming || transactions.length === 0) return;
    if (awaitedStatus !== 'PENDING' && awaitedStatus !== 'INITIATED') {
      setConfirming(null);
      if (awaitedStatus === 'PAID') toast.success('Pembayaran diterima. Undangan sudah aktif.');
      return;
    }
    const poll = setInterval(() => loadTransactions(true), 3000);
    const stop = setTimeout(() => setConfirming(null), 60000);
    return () => {
      clearInterval(poll);
      clearTimeout(stop);
    };
  }, [confirming, awaitedStatus, transactions.length]);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'PAID':
        return { label: 'Berhasil', color: 'text-green-400', icon: CheckCircle };
      case 'PENDING':
        return { label: 'Belum dibayar', color: 'text-yellow-400', icon: Clock };
      case 'INITIATED':
        return { label: 'Diproses', color: 'text-blue-400', icon: Clock };
      case 'FAILED':
        return { label: 'Gagal', color: 'text-red-400', icon: XCircle };
      case 'EXPIRED':
        return { label: 'Kadaluarsa', color: 'text-gray-400', icon: AlertTriangle };
      case 'CANCELLED':
        return { label: 'Dibatalkan', color: 'text-orange-400', icon: XCircle };
      case 'REFUNDED':
        return { label: 'Dikembalikan', color: 'text-purple-400', icon: RefreshCw };
      default:
        return { label: status, color: 'text-gray-400', icon: Clock };
    }
  };

  const formatPaymentMethod = (method: string | null) => {
    switch (method) {
      case 'BANK_TRANSFER': return 'Transfer Bank';
      case 'E_WALLET': return 'E-Wallet';
      case 'CREDIT_CARD': return 'Kartu Kredit';
      case 'QRIS': return 'QRIS';
      default: return method || '-';
    }
  };

  const newest = [...transactions].sort((a, b) => b.CREATED_AT.localeCompare(a.CREATED_AT));
  const open = newest.filter(isOpen);
  const history = newest.filter((t) => !isOpen(t));
  const statuses = [...new Set(history.map((t) => t.PAYMENT_STATUS))];
  const titleOf = (trx: TransactionData) => {
    const invitation = invitations?.find((i) => i.invitationId === trx.INVITATION_ID);
    return invitation ? invitationTitle(invitation) : 'Undangan yang sudah dihapus';
  };
  const query = searchQuery.trim().toLowerCase();
  const shown = history.filter((t) =>
    (statusFilter === 'ALL' || t.PAYMENT_STATUS === statusFilter) &&
    `${titleOf(t)} ${t.PRODUCT?.PRODUCT_NAME || ''} ${t.GATEWAY_ORDER_ID}`.toLowerCase().includes(query)
  );
  const paid = history.filter((t) => t.PAYMENT_STATUS === 'PAID');

  /** Sampul, nama undangan, dan rincian; dipakai tagihan terbuka dan riwayat */
  const describe = (trx: TransactionData) => (
    <>
      <div className="aspect-[7/10] w-12 flex-shrink-0 overflow-hidden rounded-md sm:w-14" aria-hidden="true">
        <ThemeCover name={trx.PRODUCT?.PRODUCT_NAME || 'Glasses'} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="judul text-2xl leading-tight">{titleOf(trx)}</h3>
        <p className="mt-0.5 text-sm text-gray-300">
          {[isTier(trx.PACKAGE_TIER) && `Kelas ${PACKAGES[trx.PACKAGE_TIER].name}`, trx.PRODUCT && `Tema ${trx.PRODUCT.PRODUCT_NAME}`].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-gray-400">
          {new Date(trx.PAID_AT || trx.CREATED_AT).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          {trx.PAYMENT_METHOD && `, ${formatPaymentMethod(trx.PAYMENT_METHOD)}`}
          <span className="block break-all">{trx.GATEWAY_ORDER_ID}</span>
        </p>
      </div>
    </>
  );

  if (loadingUser || loading) {
    return (
      <div className="min-h-[300px] flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-pink-500 animate-spin mx-auto" />
          <p className="text-gray-400 text-xs">Memuat transaksi...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[300px] flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
          <p className="text-gray-300 font-medium">{error}</p>
          <button
            onClick={() => loadTransactions()}
            className="min-h-11 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="py-24 text-center">
        <Receipt className="w-12 h-12 mx-auto text-gray-400" aria-hidden="true" />
        <h1 className="mt-4 text-xl font-bold">Belum ada transaksi</h1>
        <p className="mt-2 text-sm text-gray-400">Pembayaran akan muncul di sini setelah kamu mengaktifkan undangan.</p>
        <Link href="/dashboard" className="mt-6 inline-flex items-center min-h-11 px-6 rounded-xl bg-pink-600 hover:bg-pink-500 text-sm font-semibold transition-colors">
          Lihat undangan saya
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold">Transaksi</h1>
          <p className="mt-1 text-sm text-gray-400">
            {paid.length > 0 ? `${paid.length} pembayaran berhasil, total ${formatPrice(paid.reduce((sum, t) => sum + Number(t.FINAL_AMOUNT), 0))}.` : 'Belum ada pembayaran yang berhasil.'}
          </p>
        </div>
        <button onClick={() => loadTransactions()} aria-label="Muat ulang" className={secondaryButton}>
          <RefreshCw size={16} aria-hidden="true" /> <span className="hidden sm:inline">Muat ulang</span>
        </button>
      </div>

      {confirming && (
        <p role="status" className={`${panel} flex items-center gap-3 px-5 py-4 text-sm font-medium`}>
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Menunggu konfirmasi pembayaran…
        </p>
      )}

      {open.length > 0 && (
        <section aria-labelledby="belum-dibayar">
          <h2 id="belum-dibayar" className="judul mb-3 text-3xl leading-tight">Tinggal dibayar</h2>
          <ul className="space-y-4">
            {open.map((trx) => (
              <li key={trx.TRANSACTION_ID} className={`${panel} p-4 sm:flex sm:items-center sm:gap-6 sm:p-5`}>
                <div className="flex min-w-0 flex-1 gap-4">{describe(trx)}</div>
                <div className="mt-4 flex items-center justify-between gap-4 sm:mt-0 sm:justify-end">
                  {isTier(trx.PACKAGE_TIER) ? (
                    <>
                      <p className="judul whitespace-nowrap text-2xl">{formatPrice(trx.FINAL_AMOUNT)}</p>
                      <button
                        onClick={() => isTier(trx.PACKAGE_TIER) && pay(trx.INVITATION_ID, trx.PACKAGE_TIER, Number(trx.FINAL_AMOUNT))}
                        disabled={payingId === trx.INVITATION_ID} aria-label={`Bayar ${titleOf(trx)}`} className={primaryButton}
                      >
                        {payingId === trx.INVITATION_ID && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                        {payingId === trx.INVITATION_ID ? 'Membuka…' : 'Bayar sekarang'}
                      </button>
                    </>
                  ) : (
                    // Tagihan sebelum ada kelas: harganya sudah tidak berlaku
                    <>
                      <p className="text-sm text-gray-300">Harganya sudah berubah.</p>
                      <Link href="/dashboard" className={primaryButton}>Pilih kelas</Link>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {history.length > 0 && (
        <section aria-labelledby="riwayat">
          <h2 id="riwayat" className="judul mb-3 text-3xl leading-tight">Riwayat</h2>
          {(statuses.length > 1 || history.length > 5) && (
            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div role="group" aria-label="Status pembayaran" className="scrollbar-hide -mx-1 flex gap-2 overflow-x-auto p-1">
                {['ALL', ...statuses].map((status) => (
                  <button key={status} onClick={() => setStatusFilter(status)} aria-pressed={statusFilter === status} className={chip(statusFilter === status)}>
                    {status === 'ALL' ? 'Semua' : getStatusConfig(status).label} ({status === 'ALL' ? history.length : history.filter((t) => t.PAYMENT_STATUS === status).length})
                  </button>
                ))}
              </div>
              {history.length > 5 && (
                <div className="relative lg:w-72">
                  <Search size={16} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" placeholder="Cari undangan atau nomor" aria-label="Cari transaksi" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`${field} w-full pl-10`} />
                </div>
              )}
            </div>
          )}
          {shown.length === 0 ? (
            <p role="status" className="py-12 text-center text-gray-400">Tidak ada transaksi yang cocok.</p>
          ) : (
            <ul className={`${panel} divide-y divide-(--tinta)/20 px-4 sm:px-6`}>
              {shown.map((trx) => {
                const { label, color, icon: StatusIcon } = getStatusConfig(trx.PAYMENT_STATUS);
                return (
                  <li key={trx.TRANSACTION_ID} className="py-5 sm:flex sm:items-center sm:gap-6">
                    <div className="flex min-w-0 flex-1 gap-4">{describe(trx)}</div>
                    <div className="mt-3 flex items-center justify-between gap-4 pl-16 sm:mt-0 sm:block sm:pl-0 sm:text-right">
                      <p className={`judul whitespace-nowrap text-2xl ${trx.PAYMENT_STATUS === 'PAID' ? '' : 'text-gray-400 line-through'}`}>{formatPrice(trx.FINAL_AMOUNT)}</p>
                      <p className={`flex items-center gap-1.5 text-sm font-medium sm:justify-end ${color}`}><StatusIcon size={15} aria-hidden="true" /> {label}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
