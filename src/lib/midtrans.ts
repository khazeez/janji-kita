const SNAP_URL =
  process.env.NEXT_PUBLIC_IS_PRODUCTION === 'true'
    ? 'https://app.midtrans.com/snap/snap.js'
    : 'https://app.sandbox.midtrans.com/snap/snap.js';

export interface SnapCallbacks {
  onSuccess?: () => void;
  onPending?: () => void;
  onError?: () => void;
  onClose?: () => void;
}

interface Snap {
  pay: (token: string, callbacks?: SnapCallbacks) => void;
}

let snapPromise: Promise<Snap> | null = null;

/** Memuat Snap hanya saat pembayaran dibutuhkan, bukan di setiap halaman. */
export function loadSnap(): Promise<Snap> {
  if (snapPromise) return snapPromise;

  snapPromise = new Promise<Snap>((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => {
      script.remove();
      snapPromise = null; // supaya klik berikutnya bisa mencoba lagi
      reject(new Error('Gagal memuat halaman pembayaran. Periksa koneksi lalu coba lagi.'));
    };
    script.src = SNAP_URL;
    script.async = true;
    script.setAttribute(
      'data-client-key',
      process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || ''
    );
    script.onload = () => {
      const snap = (window as unknown as { snap?: Snap }).snap;
      if (snap) resolve(snap);
      else fail();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });

  return snapPromise;
}
