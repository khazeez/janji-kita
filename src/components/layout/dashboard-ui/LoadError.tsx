import { AlertCircle } from 'lucide-react';

export default function LoadError({ message, busy, onRetry, light }: { light?: boolean; message: string; busy?: boolean; onRetry: () => void }) {
  return (
    <div role='alert' className='py-24 text-center'>
      <AlertCircle className='w-10 h-10 mx-auto text-red-400' aria-hidden='true' />
      <p className={`mt-4 font-medium ${light ? '' : 'text-gray-200'}`}>{message}</p>
      <p className={`mt-1 text-sm ${light ? 'text-(--redup)' : 'text-gray-400'}`}>Periksa koneksi internet, lalu coba lagi.</p>
      <button
        onClick={onRetry}
        disabled={busy}
        className='mt-5 min-h-11 px-6 rounded-xl bg-pink-600 text-white hover:bg-pink-500 text-sm font-semibold disabled:opacity-50'
      >
        {busy ? 'Memuat...' : 'Coba lagi'}
      </button>
    </div>
  );
}
