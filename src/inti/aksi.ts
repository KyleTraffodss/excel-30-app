import type { BukuJSON, FormatBersyarat, Gaya, Grafik, Pivot, Slicer, SyaratFilter, Validasi } from './model';

/**
 * Satu-satunya cara mengubah buku kerja. Dipakai bersama oleh grid, demo, solusi, contoh keliru, dan penilai.
 * Semua alamat ditulis A1. `lembar` opsional; bila kosong memakai lembar aktif. Rumus di `ketik` ditulis KANONIK
 * (pemisah `,`, desimal `.`), kecuali sesi dibuat dengan regional lain dan `lokal: true`.
 */
export type Aksi = { lembar?: string } & (
  | { t: 'pilih'; di: string }
  | { t: 'imporBuku'; buku: BukuJSON }
  | { t: 'isi'; di: string; ketik: string; lokal?: boolean }
  | { t: 'isiBanyak'; di: string; baris: string[][]; lokal?: boolean }
  | { t: 'hapusIsi'; di: string }
  | { t: 'salin'; dari: string; ke: string; hanya?: 'nilai' | 'format' | 'rumus'; lembarTujuan?: string }
  | { t: 'potong'; dari: string; ke: string; lembarTujuan?: string }
  /** gagang isi: `dari` area sumber, `ke` area penuh termasuk sumber */
  | { t: 'isiOtomatis'; dari: string; ke: string }
  | { t: 'format'; di: string; gaya: Gaya }
  | { t: 'hapusFormat'; di: string }
  | { t: 'lebarKolom'; kolom: string; px: number }
  | { t: 'tinggiBaris'; baris: number; px: number }
  | { t: 'sisipBaris' | 'hapusBaris'; di: number; banyak?: number }
  | { t: 'sisipKolom' | 'hapusKolom'; di: string; banyak?: number }
  | { t: 'gabung' | 'pisah'; di: string }
  | { t: 'beku'; di: string }
  | { t: 'lembarBaru'; nama: string } | { t: 'lembarAktif'; nama: string } | { t: 'lembarNama'; dari: string; nama: string } | { t: 'lembarHapus'; nama: string }
  /** `kepala` true berarti baris pertama area adalah judul dan tidak ikut diurutkan */
  | { t: 'urut'; di: string; kunci: { kolom: string; arah: 'naik' | 'turun' }[]; kepala: boolean }
  | { t: 'filter'; di: string; syarat: Record<string, SyaratFilter> } | { t: 'filterReset' } | { t: 'filterMati' }
  | { t: 'tabel'; di: string; nama: string } | { t: 'tabelTotal'; nama: string; aktif: boolean } | { t: 'tabelLepas'; nama: string }
  | { t: 'validasi'; aturan: Validasi } | { t: 'hapusValidasi'; di: string }
  | { t: 'formatBersyarat'; aturan: FormatBersyarat } | { t: 'hapusFormatBersyarat'; di?: string }
  | { t: 'namai'; nama: string; rumus: string }
  | { t: 'pivot'; pivot: Pivot } | { t: 'pivotUbah'; id: string; ubah: Partial<Omit<Pivot, 'id' | 'tembolok' | 'area'>> } | { t: 'pivotHapus'; id: string } | { t: 'segarkan'; id?: string }
  | { t: 'grafik'; grafik: Grafik } | { t: 'grafikUbah'; id: string; ubah: Partial<Omit<Grafik, 'id'>> } | { t: 'grafikHapus'; id: string }
  | { t: 'slicer'; slicer: Slicer } | { t: 'slicerPilih'; id: string; pilih: string[] | null } | { t: 'slicerHapus'; id: string }
  | { t: 'cariGanti'; di?: string; cari: string; ganti: string; persis?: boolean }
  | { t: 'urungkan' } | { t: 'ulangi' }
);
export type JenisAksi = Aksi['t'];
export interface HasilAksi { ok: boolean; /** pesan ramah pengguna saat ditolak */ pesan?: string; posisi?: number; catatan?: string }
