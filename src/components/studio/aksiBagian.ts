import { toast } from 'sonner';
import { idBaru, MAKS_BAGIAN, salin, type BagianKanvas } from '@/lib/dokumen';
import { sisipkanBagian, ubahBagian } from '@/lib/studio';
import { useStudio } from './konteks';

export const bagianBaru = (b: BagianKanvas): BagianKanvas => ({ ...b, id: idBaru(), pembuka: undefined, sembunyi: undefined, kunci: undefined, elemen: salin(b.elemen) });

/** Tindakan untuk satu bagian, dipakai panel Bagian dan bilah di kanvas */
export function useAksiBagian() {
  const { dok, aktif, ubah, pilih, lihatBagian } = useStudio();
  const sisipkan = (b: BagianKanvas, sesudah = aktif.id) => {
    if (dok.bagian.length >= MAKS_BAGIAN) return void toast.info(`Paling banyak ${MAKS_BAGIAN} bagian.`);
    ubah((d) => sisipkanBagian(d, sesudah, b));
    pilih([], b.id);
    lihatBagian(b.id);
  };
  return {
    sisipkan,
    gandakan: (b: BagianKanvas) => sisipkan(bagianBaru({ ...b, nama: `${b.nama} (salinan)`.slice(0, 60) }), b.id),
    pindah: (id: string, ke: number) => ubah((d) => {
      const b = d.bagian.find((x) => x.id === id)!;
      const sisa = d.bagian.filter((x) => x.id !== id);
      return { ...d, bagian: [...sisa.slice(0, ke), b, ...sisa.slice(ke)] };
    }),
    kunci: (b: BagianKanvas) => ubah((d) => ubahBagian(d, b.id, (x) => ({ ...x, kunci: !x.kunci || undefined }))),
    sembunyikan: (b: BagianKanvas) => ubah((d) => ubahBagian(d, b.id, (x) => ({ ...x, sembunyi: !x.sembunyi || undefined }))),
    bisaHapus: (b: BagianKanvas) => dok.bagian.length > 1 && !b.kunci,
    hapus: (b: BagianKanvas) => {
      const i = dok.bagian.findIndex((x) => x.id === b.id);
      ubah((d) => ({ ...d, bagian: d.bagian.filter((x) => x.id !== b.id) }));
      pilih([], (dok.bagian[i + 1] || dok.bagian[i - 1]).id);
      toast(`${b.nama} dihapus. Tekan Urungkan untuk mengembalikan.`);
    },
  };
}
