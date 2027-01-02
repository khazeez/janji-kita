import { createContext, use } from 'react';
import type { BagianKanvas, Dokumen, Elemen } from '@/lib/dokumen';
import type { Tingkat } from '@/lib/tingkat';
import type { IsiKanvas } from '@/kanvas/Fungsi';
import type { AllInvitationData } from '@/types/interface';

type TanpaLetak<T> = T extends Elemen ? Omit<T, 'id' | 'x' | 'y'> : never;
export type ElemenBaru = TanpaLetak<Elemen>;
export type Panel = 'bagian' | 'teks' | 'bingkai' | 'foto' | 'hiasan' | 'blok' | 'latar' | 'lapisan' | 'data' | 'bagikan';
export type PanelData = 'nama' | 'acara' | 'galeri' | 'cerita' | 'hadiah';
export interface FotoDipilih { src: string; lebar: number; tinggi: number }
/** Titik tengah elemen baru */
export interface Titik { bagian: string; x: number; y: number }

export interface Studio {
  data: AllInvitationData;
  dok: Dokumen;
  isi: IsiKanvas;
  aktif: BagianKanvas;
  /** Elemen terpilih di bagian aktif */
  terpilih: Elemen[];
  /** Tingkat aset pemilik undangan */
  tingkat: Tingkat;
  isDesktop: boolean;
  /** `kunci`: perubahan beruntun dengan kunci yang sama dihitung satu langkah urungkan */
  ubah: (f: (d: Dokumen) => Dokumen, kunci?: string) => void;
  /** Mengubah semua elemen terpilih */
  atur: (f: Partial<Elemen> | ((e: Elemen) => Partial<Elemen>), kunci?: string) => void;
  pilih: (id: string[], bagian?: string) => void;
  tambah: (e: ElemenBaru, titik?: Titik) => void;
  /** Mengisi bingkai atau gambar terpilih; kalau tidak ada, menjadi gambar baru */
  pakaiFoto: (f: FotoDipilih, titik?: Titik, bingkai?: string) => void;
  potong: string | undefined;
  setPotong: (id?: string) => void;
  hapus: () => void;
  gandakan: () => void;
  bukaPanel: (p: Panel, data?: PanelData) => void;
  lihatBagian: (id: string) => void;
}
export const StudioContext = createContext<Studio>(null!);
export const useStudio = () => use(StudioContext);

/** Nama data saat diseret dari panel ke kanvas */
export const SERET_FOTO = 'application/x-janjikita-foto';
export const SERET_ELEMEN = 'application/x-janjikita-elemen';
