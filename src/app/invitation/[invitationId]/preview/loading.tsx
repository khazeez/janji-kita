import { appFont } from '@/lib/siteFont';

export default function Loading() {
  return (
    <div className={`${appFont} min-h-screen bg-gray-900 flex items-center justify-center p-4`}>
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-300 text-sm font-medium tracking-wide">Memuat Editor...</p>
      </div>
    </div>
  );
}
