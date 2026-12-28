import type { BukuJSON } from '@/inti/model';
import type { IdKompetensi, KodeKeliru } from './konten';

/** Satu percobaan selesai (lulus atau menyerah). `id` dibuat saat tugas dibuka → simpan ulang tidak menggandakan skor. */
export interface Percobaan {
  id: string; tugas: string; versiTugas: number; varian: number | null; kompetensi: IdKompetensi;
  konteks: 'pelajaran' | 'latihan' | 'ulasan' | 'proyek' | 'simulasi' | 'kuis';
  mulai: number; selesai: number; /** YYYY-MM-DD waktu lokal */ hariLokal: string;
  lulus: boolean; /** 0 = tanpa hint */ hint: number; cobaan: number; keliru: KodeKeliru[]; /** waktu aktif, tab tersembunyi tidak dihitung */ aktifMs: number;
}
export type StatusKompetensi = 'belum' | 'berlatih' | 'mandiri-sementara' | 'menunggu-uji-ulang' | 'dikuasai' | 'rapuh';
export interface Pekerjaan { /** `tugas:h01-p1-a`, `playground:…`, `ujian:…` */ id: string; buku: BukuJSON; diubah: number; /** nomor revisi untuk deteksi konflik multitab */ rev: number; tambahan?: Record<string, unknown> }
export interface PosisiBelajar { hari: number; pelajaran: string; /** tahap: jelas|demo|a|b|c|kuis|selesai */ tahap: string; diubah: number }
export interface Pengaturan { tema: 'terang' | 'gelap' | 'sistem'; regional: 'id' | 'en'; tujuan: 'sekolah' | 'admin' | 'usaha' | 'analisis' | null; gerakRingan: boolean; gamifikasi: boolean; fokus: boolean; ukuranTeks: 100 | 112 | 125 }
export interface Profil { nama: string; dibuat: number; pengaturan: Pengaturan; posisi: PosisiBelajar | null; mulaiBelajar: string | null }
export type StatusSimpan = { s: 'tersimpan'; pada: number } | { s: 'menyimpan' } | { s: 'gagal'; pesan: string; penuh: boolean };
export interface ButirUlasan { kompetensi: IdKompetensi; tugas: string; varian: number | null; jatuhTempo: string; menit: number; alasan: string }
/** Diimplementasikan di src/simpan/index.ts dan diekspor sebagai singleton `simpanan`. */
export interface Simpanan {
  buka(): Promise<void>;
  profil(): Profil; ubahProfil(f: (p: Profil) => Profil): Promise<void>;
  pekerjaan(id: string): Promise<Pekerjaan | null>;
  /** debounce internal ≤ 400 ms; `segera` menulis sekarang (dipanggil saat pindah langkah / tab disembunyikan) */
  simpanPekerjaan(id: string, buku: BukuJSON, tambahan?: Record<string, unknown>, segera?: boolean): Promise<void>;
  hapusPekerjaan(id: string): Promise<void>;
  /** idempoten menurut `id` */ catat(p: Percobaan): Promise<void>;
  percobaan(): Percobaan[];
  status(): StatusSimpan; cobaLagi(): Promise<void>;
  langgan(f: () => void): () => void;
  /** terpicu bila tab lain menulis pekerjaan yang sama */ saatKonflik(f: (id: string) => void): () => void;
  ekspor(): Promise<string>; /** validasi penuh sebelum menyentuh data lama */ pulihkan(teks: string): Promise<{ ok: true; ringkas: string } | { ok: false; pesan: string }>;
  hapusSemua(): Promise<void>;
}
