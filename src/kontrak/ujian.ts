import type { BukuJSON } from '@/inti/model';
export type VarianUjian = 'A' | 'B' | 'C' | 'D' | 'E';
export type BidangUjian = 'formula' | 'pembersihan' | 'lookup' | 'analisis' | 'dashboard' | 'ketahanan' | 'kerapian';
export interface ButirNilai { id: string; bidang: BidangUjian; uraian: string; maks: number; /** null = belum dinilai */ poin: number | null; cara: 'otomatis' | 'manual'; bukti: string }
export interface HasilUjian {
  percobaan: string; varian: VarianUjian; /** resmi = dinilai server memakai kunci terpisah; mandiri = dihitung di perangkat sendiri */ mode: 'resmi' | 'mandiri';
  butir: ButirNilai[]; total: number; perBidang: Record<BidangUjian, { poin: number; maks: number; persen: number; lengkap: boolean }>;
  keputusan: 'lulus' | 'belum-lulus' | 'menunggu-tinjauan'; alasan: string[]; /** id pelajaran untuk remedial */ remedial: string[]; sumber: 'simulator' | 'xlsx';
}
export interface SerahanUjian { percobaan: string; varian: VarianUjian; buku: BukuJSON; memo: string; sumber: 'simulator' | 'xlsx' }
/** API server (opsional): GET /api/sehat · POST /api/ujian/mulai {hindari?:VarianUjian[]} → {percobaan,varian,produk,transaksi} · POST /api/ujian/kumpul SerahanUjian → HasilUjian · POST /api/ujian/tinjau {percobaan,penilai,butir:{id,poin,catatan}[]} → HasilUjian */
