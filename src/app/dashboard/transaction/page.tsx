'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { toast } from 'sonner';
import { loadSnap } from '@/lib/midtrans';
import { useCurrentUser } from '@/hooks/useData';
import {
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Loader2,
  Search,
  Receipt,
  Package,
  ArrowUpDown,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

const PaymentDetailModal = dynamic(
  () => import('@/components/payment/PaymentDetailModal'),
  { ssr: false }
);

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

interface PaymentDetailData {
  type: string;
  vaNumbers?: { bank: string; va_number: string }[];
  billKey?: string;
  billerCode?: string;
  actions?: { name: string; url: string }[];
  bank?: string;
  maskedCard?: string;
  rawType?: string;
}

type StatusFilter = 'ALL' | 'PAID' | 'PENDING' | 'INITIATED' | 'FAILED' | 'EXPIRED' | 'CANCELLED' | 'REFUNDED';

export default function TransactionPage() {
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<TransactionData[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [detailTid, setDetailTid] = useState<string | null>(null);
  const [detailData, setDetailData] = useState<{
    transactionId: string;
    paymentMethod: string | null;
    paymentDetails: PaymentDetailData | null;
    grossAmount: string | null;
    transactionTime: string | null;
    currentStatus: string;
  } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [autoChecked, setAutoChecked] = useState(false);

  async function checkStatus(transactionId: string, silent = false) {
    setCheckingId(transactionId);
    try {
      const res = await fetch('/api/midtrans/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Gagal cek status');
      setTransactions(prev =>
        prev.map(t =>
          t.TRANSACTION_ID === transactionId
            ? { ...t, PAYMENT_STATUS: result.currentStatus, PAYMENT_METHOD: result.paymentMethod || t.PAYMENT_METHOD }
            : t
        )
      );
    } catch (error) {
      console.error('Check status error:', error);
      if (!silent) toast.error('Status belum bisa dicek. Silakan coba lagi.');
    } finally {
      setCheckingId(null);
    }
  }

  async function retryPayment(trx: TransactionData) {
    setRetryingId(trx.TRANSACTION_ID);
    try {
      const res = await fetch('/api/midtrans/retry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId: trx.TRANSACTION_ID }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: 'Gagal memproses pembayaran' }));
        throw new Error(err.message);
      }
      const { snapToken, invitationId } = await res.json();
      const snap = await loadSnap();
      snap.pay(snapToken, {
        onSuccess: async () => {
          await fetch('/api/midtrans/success', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ invitationId }),
          });
          window.location.reload();
        },
        onPending: () => setRetryingId(null),
        onError: () => setRetryingId(null),
        onClose: () => setRetryingId(null),
      });
    } catch (error) {
      console.error('Retry payment error:', error);
      toast.error(error instanceof Error ? error.message : 'Gagal memproses pembayaran');
      setRetryingId(null);
    }
  }

  async function showPaymentDetail(trx: TransactionData) {
    setDetailTid(trx.TRANSACTION_ID);
    setDetailLoading(true);
    try {
      const res = await fetch('/api/midtrans/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId: trx.TRANSACTION_ID }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Gagal memuat detail');
      {
        setDetailData({
          transactionId: result.transactionId,
          paymentMethod: result.paymentMethod,
          paymentDetails: result.paymentDetails,
          grossAmount: result.grossAmount,
          transactionTime: result.transactionTime,
          currentStatus: result.currentStatus,
        });
        setTransactions(prev =>
          prev.map(t =>
            t.TRANSACTION_ID === trx.TRANSACTION_ID
              ? { ...t, PAYMENT_STATUS: result.currentStatus, PAYMENT_METHOD: result.paymentMethod || t.PAYMENT_METHOD }
              : t
          )
        );
      }
    } catch (error) {
      console.error('Fetch payment detail error:', error);
      toast.error('Detail pembayaran gagal dimuat. Silakan coba lagi.');
    } finally {
      setDetailLoading(false);
    }
  }

  async function loadTransactions() {
    if (!user?.id) return;
    setLoading(true);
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

  useEffect(() => {
    if (transactions.length === 0 || autoChecked) return;
    const pending = transactions.filter(t => t.PAYMENT_STATUS === 'PENDING');
    if (pending.length === 0) return;
    setAutoChecked(true);
    pending.forEach(trx => checkStatus(trx.TRANSACTION_ID, true));
  }, [transactions, autoChecked]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'PAID':
        return { label: 'Berhasil', color: 'text-green-500', bg: 'bg-green-500/10 border-green-500/20', icon: CheckCircle };
      case 'PENDING':
        return { label: 'Menunggu pembayaran', color: 'text-yellow-500', bg: 'bg-yellow-500/10 border-yellow-500/20', icon: Clock };
      case 'INITIATED':
        return { label: 'Belum dibayar', color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20', icon: Clock };
      case 'FAILED':
        return { label: 'Gagal', color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20', icon: XCircle };
      case 'EXPIRED':
        return { label: 'Kadaluarsa', color: 'text-gray-400', bg: 'bg-gray-500/10 border-gray-500/20', icon: AlertTriangle };
      case 'CANCELLED':
        return { label: 'Dibatalkan', color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20', icon: XCircle };
      case 'REFUNDED':
        return { label: 'Dikembalikan', color: 'text-purple-500', bg: 'bg-purple-500/10 border-purple-500/20', icon: RefreshCw };
      default:
        return { label: status, color: 'text-gray-400', bg: 'bg-gray-500/10 border-gray-500/20', icon: Clock };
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

  const filteredTransactions = transactions
    .filter(trx => {
      const matchesSearch =
        (trx.PRODUCT?.PRODUCT_NAME || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        trx.GATEWAY_ORDER_ID.toLowerCase().includes(searchQuery.toLowerCase()) ||
        trx.TRANSACTION_ID.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || trx.PAYMENT_STATUS === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.CREATED_AT).getTime();
      const dateB = new Date(b.CREATED_AT).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const stats = {
    total: transactions.length,
    paid: transactions.filter(t => t.PAYMENT_STATUS === 'PAID').length,
    pending: transactions.filter(t => t.PAYMENT_STATUS === 'PENDING' || t.PAYMENT_STATUS === 'INITIATED').length,
    totalSpent: transactions
      .filter(t => t.PAYMENT_STATUS === 'PAID')
      .reduce((acc, t) => acc + t.FINAL_AMOUNT, 0),
  };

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
            onClick={loadTransactions}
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
    <div className="space-y-6">
      <div>
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-white tracking-tight">Transaksi</h1>
        <p className="text-gray-400 text-xs lg:text-sm mt-0.5 sm:mt-1">Pembayaran untuk mengaktifkan undangan.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-gray-800/50 border border-gray-700/50 p-3 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl space-y-1 sm:space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-xs font-medium">Total transaksi</p>
            <Receipt className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" />
          </div>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white">{stats.total}</p>
        </div>

        <div className="bg-gray-800/50 border border-gray-700/50 p-3 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl space-y-1 sm:space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-xs font-medium">Berhasil</p>
            <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
          </div>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white">{stats.paid}</p>
        </div>

        <div className="bg-gray-800/50 border border-gray-700/50 p-3 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl space-y-1 sm:space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-xs font-medium">Belum dibayar</p>
            <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500" />
          </div>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white">{stats.pending}</p>
        </div>

        <div className="bg-gray-800/50 border border-gray-700/50 p-3 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl space-y-1 sm:space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-gray-400 text-xs font-medium">Total dibayar</p>
            <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500" />
          </div>
          <p className="text-sm sm:text-base lg:text-lg font-bold text-white">{formatCurrency(stats.totalSpent)}</p>
        </div>
      </div>

      <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl">
        <div className="p-3 sm:p-4 lg:p-6 border-b border-gray-700/50 flex flex-col sm:flex-row gap-2.5 sm:gap-4 justify-between items-stretch sm:items-center">
          <div className="relative w-full sm:w-auto sm:flex-1 sm:max-w-sm lg:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari tema atau nomor pesanan"
              aria-label="Cari transaksi"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-2.5 bg-gray-900/50 border border-gray-700/50 rounded-lg sm:rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="flex-1 sm:flex-none px-3 sm:px-4 py-2 sm:py-2.5 bg-gray-900/50 border border-gray-700/50 rounded-lg sm:rounded-xl text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/50"
            >
              <option value="ALL">Semua Status</option>
              <option value="PAID">Berhasil</option>
              <option value="PENDING">Menunggu pembayaran</option>
              <option value="INITIATED">Belum dibayar</option>
              <option value="FAILED">Gagal</option>
              <option value="EXPIRED">Kadaluarsa</option>
              <option value="CANCELLED">Dibatalkan</option>
              <option value="REFUNDED">Dikembalikan</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
              className="w-11 h-11 flex items-center justify-center bg-gray-900/50 border border-gray-700/50 rounded-lg sm:rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors flex-shrink-0"
              title={sortOrder === 'newest' ? 'Terbaru dulu' : 'Terlama dulu'}
              aria-label={sortOrder === 'newest' ? 'Urutan: terbaru dulu' : 'Urutan: terlama dulu'}
            >
              <ArrowUpDown className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              onClick={loadTransactions}
              className="w-11 h-11 flex items-center justify-center bg-gray-900/50 border border-gray-700/50 rounded-lg sm:rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors flex-shrink-0"
              title="Muat ulang"
              aria-label="Muat ulang"
            >
              <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        <div className="divide-y divide-gray-700/50">
          {filteredTransactions.length === 0 ? (
            <div className="p-8 sm:p-12 text-center">
              <div className="bg-gray-900/50 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <Package className="w-6 h-6 sm:w-7 sm:h-7 text-gray-700" />
              </div>
              <p className="text-gray-400 font-medium text-sm sm:text-base">Tidak ada transaksi yang cocok</p>
              <p className="text-gray-400 text-xs mt-1">Coba kata kunci atau status lain.</p>
            </div>
          ) : (
            filteredTransactions.map((trx) => {
              const statusConfig = getStatusConfig(trx.PAYMENT_STATUS);
              const StatusIcon = statusConfig.icon;

              return (
                <div key={trx.TRANSACTION_ID} className="p-3 sm:p-4 lg:p-6 hover:bg-gray-700/10 transition-colors">
                  <div className="flex gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-xl sm:rounded-2xl overflow-hidden bg-gray-900 flex-shrink-0 border border-gray-700/50">
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 sm:gap-4">
                        <div className="min-w-0">
                          <h3 className="text-xs sm:text-sm lg:text-base font-bold text-white truncate">
                            {trx.PRODUCT?.PRODUCT_NAME || 'Undangan Digital'}
                          </h3>
                          <p className="text-xs text-gray-400 mt-0.5 truncate">
                            {trx.GATEWAY_ORDER_ID}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-xs  font-medium border flex-shrink-0 flex items-center gap-1 ${statusConfig.bg} ${statusConfig.color}`}>
                            <StatusIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                            {statusConfig.label}
                          </span>
                          <button
                            onClick={() => checkStatus(trx.TRANSACTION_ID)}
                            disabled={checkingId === trx.TRANSACTION_ID}
                            aria-label="Cek status pembayaran"
                            className="w-11 h-11 flex items-center justify-center rounded-lg hover:bg-gray-700 transition-colors text-gray-400 hover:text-gray-300 disabled:opacity-50"
                            title="Cek status terbaru dari Midtrans"
                          >
                            <RefreshCw className={`w-4 h-4 ${checkingId === trx.TRANSACTION_ID ? 'animate-spin' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 mt-2 sm:mt-2.5">
                        <span className="text-sm sm:text-base lg:text-lg font-bold text-white">
                          {formatCurrency(trx.FINAL_AMOUNT)}
                        </span>

                        {trx.DISCOUNT_AMOUNT > 0 && (
                          <span className="text-xs text-gray-400 line-through">
                            {formatCurrency(trx.ORIGINAL_AMOUNT)}
                          </span>
                        )}

                        <span className="text-gray-700 hidden sm:block">&bull;</span>

                        <span className="text-xs text-gray-400">
                          {new Date(trx.CREATED_AT).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>

                        {trx.PAYMENT_METHOD && (
                          <>
                            <span className="text-gray-700 hidden sm:block">&bull;</span>
                            <span className="text-xs text-gray-400">
                              {formatPaymentMethod(trx.PAYMENT_METHOD)}
                            </span>
                          </>
                        )}
                      </div>


                      {trx.PAYMENT_STATUS === 'INITIATED' && (
                        <div className="mt-3">
                          <button
                            onClick={() => retryPayment(trx)}
                            disabled={retryingId === trx.TRANSACTION_ID}
                            className="inline-flex items-center gap-2 px-4 min-h-11 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                          >
                            {retryingId === trx.TRANSACTION_ID ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <CreditCard className="w-3 h-3" />
                            )}
                            {retryingId === trx.TRANSACTION_ID ? 'Memproses...' : 'Lanjutkan pembayaran'}
                          </button>
                        </div>
                      )}

                      {(trx.PAYMENT_STATUS === 'PENDING') && (
                        <div className="mt-3">
                          <button
                            onClick={() => showPaymentDetail(trx)}
                            disabled={detailLoading && detailTid === trx.TRANSACTION_ID}
                            className="inline-flex items-center gap-2 px-4 min-h-11 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
                          >
                            {detailLoading && detailTid === trx.TRANSACTION_ID ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Receipt className="w-3 h-3" />
                            )}
                            {detailLoading && detailTid === trx.TRANSACTION_ID ? 'Memuat...' : 'Lihat Detail Pembayaran'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {filteredTransactions.length > 0 && (
          <div className="px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 lg:py-4 bg-gray-900/30 border-t border-gray-700/50 flex justify-between items-center">
            <p className="text-xs text-gray-400">
              Menampilkan <span className="font-bold text-white">{filteredTransactions.length}</span> dari <span className="font-bold text-white">{transactions.length}</span> transaksi
            </p>
          </div>
        )}
      </div>

      {detailData && (
        <PaymentDetailModal
          data={detailData}
          onClose={() => setDetailData(null)}
        />
      )}
    </div>
  );
}
