import { toast } from 'sonner';
import { NAMA_TINGKAT, type Tingkat } from '@/lib/tingkat';

/** Aset atau animasi terkunci: memberi tahu tingkatnya, tidak masuk ke desain */
export function beriTahuTerkunci(nama: string, tingkat: Tingkat) {
  toast(`${nama} termasuk ${NAMA_TINGKAT[tingkat]}`, {
    description: `Terbuka kalau kamu punya satu template ${NAMA_TINGKAT[tingkat]}${tingkat === 'platinum' ? '' : ' atau di atasnya'}.`, action: { label: 'Lihat template', onClick: () => window.open('/catalogue', '_blank', 'noopener') },
  });
}
