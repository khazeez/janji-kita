import { useEffect, useMemo, useState } from 'react';
import type { AllInvitationData } from '@/types/interface';
import { invitationTitle } from '../invitation';
import { bacaDokumen, type Dokumen } from '../dokumen';
import { CATEGORY_INFO, toCategory, type EventCategory } from '../eventCategory';
import { isKanvas } from '../kanvas';
import { kodeTemplat } from './bawaan';
import { templatBaru } from './index';


/** Menyesuaikan kalimat contohnya dengan jenis acara. Nama, tanggal, dan foto sudah mengikuti data lewat isian. */
export function sesuaikan(d: Dokumen, kategori: EventCategory, judul: string): Dokumen {
  if (kategori === 'wedding') return d;
  const { personLabel, salam, titleFor } = CATEGORY_INFO[kategori];
  const ganti = (s: string) => s.replaceAll('Ulang Tahun Raka', judul).replaceAll('Yang berulang tahun', personLabel).replace(/^Salam hangat,$/, salam ? 'Assalamu’alaikum Wr. Wb.' : 'Salam hangat,');
  return { ...d, bagian: d.bagian.map((b) => ({
    // Acara tanpa orang yang dirayakan tidak butuh bagian ini
    ...b, ...(b.nama === 'Yang punya acara' && !titleFor && { sembunyi: true }),
    elemen: b.elemen.map((e) => (e.jenis === 'teks' ? { ...e, isi: ganti(e.isi) } : e)),
  })) };
}

/** Template bergambar disimpan sebagai berkas di public/templat, dibuat oleh scripts/templat. Diunduh hanya kalau dipakai. */
export async function muatTemplat(nama: string, kategori: EventCategory, judul: string): Promise<Dokumen> {
  if (isKanvas(nama)) return templatBaru(nama);
  const res = await fetch(`/templat/${encodeURIComponent(kodeTemplat(nama))}.json`);
  // Template lama yang sudah tidak dijual belum tentu punya berkasnya
  if (res.status === 404) return templatBaru('Kertas Pagi');
  if (!res.ok) throw new Error('Template gagal dimuat.');
  const isi = await res.json();
  return sesuaikan(bacaDokumen(kategori === 'wedding' ? isi.nikah : isi.lain), kategori, judul);
}

/** Dokumen templatnya, `null` selama dimuat. `lewati`: tidak perlu dimuat. */
export function useTemplat(nama: string | undefined, kategori: unknown, judul: string, lewati = false) {
  const [hasil, setHasil] = useState<{ kunci: string; dokumen?: Dokumen; gagal?: boolean }>();
  const [ulang, setUlang] = useState(0);
  const kunci = `${nama}|${kategori}|${judul}`;
  useEffect(() => {
    if (lewati || !nama) return;
    let batal = false;
    muatTemplat(nama, toCategory(kategori), judul).then((dokumen) => !batal && setHasil({ kunci, dokumen }), () => !batal && setHasil({ kunci, gagal: true }));
    return () => { batal = true; };
  }, [nama, kategori, judul, lewati, kunci, ulang]);
  const kini = hasil?.kunci === kunci ? hasil : undefined;
  return { dokumen: kini?.dokumen ?? null, gagal: !!kini?.gagal, cobaLagi: () => { setHasil(undefined); setUlang((n) => n + 1); } };
}

/** Undangan contoh di katalog: desainnya dari template. Yang sudah punya desain sendiri tidak diubah. */
export function useContoh(data: AllInvitationData, lewati = false) {
  const nama = data.product?.productName;
  const sudah = lewati || !!data.invitationDocument?.draft || isKanvas(nama);
  const { dokumen, gagal } = useTemplat(nama, data.eventCategory, invitationTitle(data), sudah);
  const isi = useMemo(() => (sudah || !dokumen ? data : { ...data, invitationDocument: { draft: dokumen } }), [data, dokumen, sudah]);
  return { data: isi, memuat: !sudah && !dokumen && !gagal };
}
