'use client';

import { useState, useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { usePayment, type JenisBeli } from '@/hooks/usePayment';
import { segarkanAkun, useCurrentUser, useProducts, useUserInvitations } from '@/hooks/useData';
import { AlertCircle, AlertTriangle, CheckCircle, Clock, Coins, LayoutTemplate, Loader2, Receipt, RefreshCw, Search, XCircle } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { field, primaryButton, quietButton, rows, secondaryButton, tab, tabs } from '@/components/layout/dashboard-ui/styles';
import { namaDesain } from '@/lib/desain';
import { formatPrice } from '@/lib/price';
import { keTingkat, NAMA_TINGKAT } from '@/lib/tingkat';

interface TransactionData {
  TRANSACTION_ID: string;
  USER_ID: string;
  INVITATION_ID: string | null;
  PRODUCT_ID: string | null;
  PROMO_ID: string | null;
  ORIGINAL_AMOUNT: number;
  DISCOUNT_AMOUNT: number;
  FINAL_AMOUNT: number;
  PAYMENT_STATUS: string;
  PAYMENT_METHOD: string | null;
  GATEWAY_ORDER_ID: string;
  PACKAGE_TIER: string | null;
  /** package = pembayaran dari masa paket, sebelum ada kredit */
  KIND: 'package' | 'template' | 'credit' | 'renewal';
  ITEM_ID: string | null;
  QUANTITY: number | null;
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

/** Tagihan yang masih terbuka: halaman bayarnya bisa dibuka lagi. Paket lama sudah tidak dijual, jadi tagihannya masuk riwayat. */
const isOpen = (t: TransactionData) => t.KIND !== 'package' && (t.PAYMENT_STATUS === 'PENDING' || t.PAYMENT_STATUS === 'INITIATED');
/** Dua jenis belanja: paket (beserta templatenya) dan kredit. Perpanjangan hanya muncul kalau pernah ada. */
const JENIS = { semua: 'Semua', paket: 'Paket', kredit: 'Kredit', perpanjangan: 'Perpanjangan' } as const;
type Jenis = keyof typeof JENIS;
const jenisDari = (t: TransactionData): Jenis => (t.KIND === 'credit' ? 'kredit' : t.KIND === 'renewal' ? 'perpanjangan' : 'paket');
/** Cara membayar lagi tagihan ini */
const bayarLagi = (t: TransactionData): [JenisBeli, string] => (t.KIND === 'template' ? ['template', t.PRODUCT_ID!] : t.KIND === 'credit' ? ['kredit', t.ITEM_ID!] : ['perpanjang', t.INVITATION_ID!]);
const DITERIMA = { package: 'Pembayaran diterima.', template: 'Pembayaran diterima. Template sudah jadi milikmu.', credit: 'Pembayaran diterima. Kreditmu sudah bertambah.', renewal: 'Pembayaran diterima. Masa aktif undanganmu diperpanjang.' };

export default function TransactionPage() {
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const { data: invitations } = useUserInvitations(user?.id);
  const [searchQuery, setSearchQuery] = useState('');
  const { data: produk } = useProducts();
  const [jenis, setJenis] = useState<Jenis>('semua');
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
      // Tagihan paket lama yang belum dibayar sudah tidak bisa dibayar
      setTransactions((result.data || []).map((t: TransactionData) => (t.KIND === 'package' && /^(PENDING|INITIATED)$/.test(t.PAYMENT_STATUS) ? { ...t, PAYMENT_STATUS: 'EXPIRED' } : t)));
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
      if (awaitedStatus === 'PAID') {
        toast.success(DITERIMA[awaited!.KIND]);
        segarkanAkun();
      }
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
        return { label: 'Kedaluwarsa', color: 'text-gray-400', icon: AlertTriangle };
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
    if (trx.KIND === 'template') {
      const tier = produk?.find((p) => p.productId === trx.PRODUCT_ID)?.tier;
      return tier ? `Paket ${NAMA_TINGKAT[keTingkat(tier)]}` : `Template ${trx.PRODUCT?.PRODUCT_NAME || ''}`;
    }
    if (trx.KIND === 'credit') return `${trx.QUANTITY} kredit`;
    return invitation ? namaDesain(invitation) : 'Undangan yang sudah dihapus';
  };
  const query = searchQuery.trim().toLowerCase();
  const shown = history.filter((t) =>
    (jenis === 'semua' || jenisDari(t) === jenis) &&
    (statusFilter === 'ALL' || t.PAYMENT_STATUS === statusFilter) &&
    `${titleOf(t)} ${t.PRODUCT?.PRODUCT_NAME || ''} ${t.GATEWAY_ORDER_ID}`.toLowerCase().includes(query)
  );
  const jenisAda = (Object.keys(JENIS) as Jenis[]).filter((j) => j !== 'perpanjangan' || history.some((t) => jenisDari(t) === j));
  const belanja = (
    <div className="flex flex-wrap gap-2">
      <Link href="/dashboard/catalogue" className={secondaryButton}><LayoutTemplate size={17} aria-hidden="true" /> Beli paket</Link>
      <Link href="/dashboard/credits" className={secondaryButton}><Coins size={17} aria-hidden="true" /> Beli kredit</Link>
    </div>
  );
  const paid = history.filter((t) => t.PAYMENT_STATUS === 'PAID');

  const row = (trx: TransactionData, below?: ReactNode) => {
    const { label, color, icon: StatusIcon } = getStatusConfig(trx.PAYMENT_STATUS);
    return (
      <li key={trx.TRANSACTION_ID} className="flex gap-4 py-5 sm:gap-6">
        <div className="aspect-[7/10] w-14 flex-shrink-0 self-start overflow-hidden rounded-md sm:w-16" aria-hidden="true">
          {trx.PRODUCT?.PRODUCT_NAME ? <ThemeCover name={trx.PRODUCT.PRODUCT_NAME} /> : <span className="flex h-full items-center justify-center bg-(--sage-muda)"><Coins size={22} /></span>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="judul text-xl leading-tight sm:text-2xl">{titleOf(trx)}</h3>
              <p className="mt-0.5 text-sm text-gray-300">
                {trx.KIND === 'package' ? 'Paket undangan' : trx.KIND === 'renewal' ? `Perpanjangan ${trx.QUANTITY} bulan` : trx.KIND === 'credit' ? 'Kredit undangan' : `Template ${trx.PRODUCT?.PRODUCT_NAME || ''}`}
              </p>
            </div>
            <div className="flex-shrink-0 text-right">
              {<p className={`judul whitespace-nowrap text-xl sm:text-2xl leading-tight ${isOpen(trx) || trx.PAYMENT_STATUS === 'PAID' ? '' : 'text-gray-400 line-through'}`}>{formatPrice(trx.FINAL_AMOUNT)}</p>}
              <p className={`mt-0.5 flex items-center justify-end gap-1.5 text-sm font-medium ${color}`}><StatusIcon size={15} aria-hidden="true" /> {label}</p>
            </div>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-400">
            {new Date(trx.PAID_AT || trx.CREATED_AT).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            {trx.PAYMENT_METHOD && `, ${formatPaymentMethod(trx.PAYMENT_METHOD)}`}
            <span className="block break-all sm:inline sm:before:content-[',_']">{trx.GATEWAY_ORDER_ID}</span>
          </p>
          {below}
        </div>
      </li>
    );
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
        <p className="mt-2 text-sm text-gray-400">Pembelian paket dan kredit muncul di sini.</p>
        <div className="mt-6 flex justify-center">{belanja}</div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1>Transaksi</h1>
          <p className="mt-1 text-sm text-gray-400">
            {paid.length > 0 ? `${paid.length} pembayaran berhasil, total ${formatPrice(paid.reduce((sum, t) => sum + Number(t.FINAL_AMOUNT), 0))}.` : 'Belum ada pembayaran yang berhasil.'}
          </p>
        </div>
        <button onClick={() => loadTransactions()} aria-label="Muat ulang" className={quietButton}>
          <RefreshCw size={16} aria-hidden="true" /> <span className="hidden sm:inline">Muat ulang</span>
        </button>
      </div>

      {belanja}

      {confirming && (
        <p role="status" className="flex items-center gap-3 text-sm font-medium">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Menunggu konfirmasi pembayaran…
        </p>
      )}

      {open.length > 0 && (
        <section aria-labelledby="belum-dibayar">
          <h2 id="belum-dibayar" className="judul mb-1 text-3xl leading-tight">Tinggal dibayar</h2>
          <ul className={rows}>
            {open.map((trx) => row(trx, (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <button
                  onClick={() => pay(...bayarLagi(trx), Number(trx.FINAL_AMOUNT))}
                  disabled={!!payingId} aria-label={`Bayar ${titleOf(trx)}`} className={primaryButton}
                >
                  {payingId === bayarLagi(trx)[1] && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
                  {payingId === bayarLagi(trx)[1] ? 'Membuka…' : 'Bayar sekarang'}
                </button>
              </div>
            )))}
          </ul>
        </section>
      )}

      {history.length > 0 && (
        <section aria-labelledby="riwayat">
          <h2 id="riwayat" className="judul mb-1 text-3xl leading-tight">Riwayat</h2>
          <div className="mb-2 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div role="group" aria-label="Jenis transaksi" className={tabs}>
              {jenisAda.map((j) => (
                <button key={j} onClick={() => setJenis(j)} aria-pressed={jenis === j} className={tab(jenis === j)}>
                  {JENIS[j]} ({history.filter((t) => j === 'semua' || jenisDari(t) === j).length})
                </button>
              ))}
            </div>
            {(statuses.length > 1 || history.length > 5) && (
              <div className="flex gap-2">
                {history.length > 5 && (
                  <div className="relative min-w-0 flex-1 lg:w-56">
                    <Search size={16} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="text" placeholder="Cari nama atau nomor" aria-label="Cari transaksi" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`${field} w-full pl-10`} />
                  </div>
                )}
                {statuses.length > 1 && (
                  <select aria-label="Status pembayaran" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${field} min-w-0 px-3!`}>
                    <option value="ALL">Semua status</option>
                    {statuses.map((s) => <option key={s} value={s}>{getStatusConfig(s).label}</option>)}
                  </select>
                )}
              </div>
            )}
          </div>
          {shown.length === 0 ? (
            <p role="status" className="py-12 text-center text-gray-400">Tidak ada transaksi yang cocok.</p>
          ) : (
            <ul className={rows}>{shown.map((trx) => row(trx))}</ul>
          )}
        </section>
      )}
    </div>
  );
}
