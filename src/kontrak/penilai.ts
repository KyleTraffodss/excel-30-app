import type { KodeKeliru, Tugas } from './konten';
import type { Sesi } from '@/inti/sesi';

export interface HasilCek { ke: number; status: 'benar' | 'salah' | 'belumDinilai'; pesan: string; kode?: KodeKeliru; /** `Lembar!B6` untuk disorot */ bukti?: string }
export interface HasilPeriksa {
  /** semua cek otomatis benar. `belumDinilai` tidak menggagalkan, tetapi dilaporkan. */ lulus: boolean;
  cek: HasilCek[];
  /** umpan balik utama: bukti spesifik + satu langkah perbaikan */ utama: HasilCek | null;
  /** nilai benar tetapi cara belum sesuai tujuan */ nilaiBenarCaraLain: boolean;
  belumDinilai: number;
}
/** Diimplementasikan di src/penilai/index.ts. Murni; tidak pernah mengubah `sesi`. */
export type Periksa = (tugas: Tugas, sesi: Sesi, opsi?: { varian?: number }) => HasilPeriksa;
/** Buku awal tugas, termasuk varian. */
export type SiapkanBuku = (tugas: Tugas, varian?: number) => import('@/inti/model').BukuJSON;
