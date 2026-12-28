/**
 * KONTRAK KONTEN. Diubah hanya oleh integrator.
 *
 * Teks memakai markah ringan: `kode` untuk alamat/fungsi/rumus, **tebal**, baris baru = paragraf.
 * Rumus di dalam `kode` SELALU kanonik dan diawali "=" → UI menampilkannya sesuai regional pengguna.
 */
import type { Aksi } from '@/inti/aksi';
import type { BukuJSON, Gaya } from '@/inti/model';

export type IdKompetensi =
  | 'navigasi' | 'masukan' | 'tipe-data' | 'format' | 'aritmetika' | 'agregat' | 'referensi' | 'logika' | 'logika-majemuk' | 'agregat-bersyarat'
  | 'audit' | 'teks' | 'pembersihan' | 'tanggal' | 'lookup' | 'lookup-lanjut' | 'model-laporan' | 'tabel-data' | 'validasi' | 'larik-dinamis' | 'pivot' | 'visual' | 'impor' | 'komunikasi';

export type KodeKeliru =
  | 'sel-salah' | 'judul-tertimpa' | 'data-berubah' | 'belum-diisi' | 'tipe-teks' | 'tipe-salah' | 'nilai-tempel' | 'nilai-salah' | 'rentang-kurang' | 'rentang-lebih' | 'total-ikut'
  | 'referensi-bergeser' | 'referensi-terkunci' | 'referensi-salah' | 'operator-salah' | 'urutan-operasi' | 'fungsi-salah' | 'fungsi-diminta' | 'argumen-tertukar' | 'batas-inklusif' | 'syarat-kurang' | 'syarat-salah'
  | 'kosong-vs-nol' | 'pencarian-kira' | 'tidak-ditangani' | 'galat-disembunyikan' | 'galat' | 'urutan' | 'baris-terpisah' | 'spill-terhalang' | 'format-salah' | 'format-sebagai-teks' | 'spasi' | 'posisi-karakter'
  | 'tanggal-salah' | 'ringkasan-salah' | 'belum-segar' | 'filter-tersisa' | 'visual-salah' | 'aturan-kurang' | 'siklus' | 'lain';

/** Nilai acuan yang ditulis penyusun dari hitungan independen (bukan disalin dari mesin). */
export type Acuan = string | number | boolean | null | { galat: string };

/** Satu butir pemeriksaan. `di` boleh `Lembar!A1:B2`. Tidak ada `id`: urutan menentukan prioritas umpan balik. */
export type Cek =
  /** Nilai bertipe. `harap` skalar atau matriks [baris][kolom] atau daftar satu dimensi mengikuti arah area. */
  | { c: 'nilai'; di: string; harap: Acuan | Acuan[] | Acuan[][]; toleransi?: number; /** terima beda huruf besar-kecil */ longgar?: boolean }
  /** Sel wajib rumus (bukan angka tempelan). `fungsi`: setiap grup wajib terpenuhi salah satunya. `larang`: fungsi terlarang. */
  | { c: 'rumus'; di: string; fungsi?: string[][]; larang?: string[]; /** referensi wajib tersentuh rumus, mis. 'B2:B6' */ rujuk?: string[]; /** semua sel di `di` harus memakai pola rumus yang sama */ seragam?: boolean; pesan?: string }
  /** Ubah masukan di salinan terisolasi, lalu `di` harus sama dengan hasil solusi acuan di bawah perubahan yang sama DAN dengan `harap` bila ditulis. */
  | { c: 'mutasi'; ubah: Record<string, string | number | boolean | null>; di: string; harap?: Acuan | Acuan[] | Acuan[][]; toleransi?: number; /** segarkan pivot dahulu */ segarkan?: boolean }
  /** Area tidak boleh berubah dari keadaan awal */
  | { c: 'tetap'; di: string }
  | { c: 'kosong'; di: string }
  /** Sel aktif/area terpilih */
  | { c: 'pilihan'; di: string }
  | { c: 'tampilan'; di: string; /** jenis format angka */ angka?: 'rupiah' | 'persen' | 'tanggal' | 'teks' | 'ribuan' | 'desimal2'; gaya?: Partial<Gaya> }
  | { c: 'lebar'; kolom: string; minPx?: number; maksPx?: number }
  | { c: 'jejak'; /** jenis aksi yang harus pernah dilakukan */ aksi: Aksi['t'][]; pesan: string }
  | { c: 'lembar'; ada: string[]; tidakAda?: string[]; aktif?: string }
  /** Urutan baris & keutuhan pasangan antarkolom dibanding data awal */
  | { c: 'urut'; di: string; kunci: { kolom: string; arah: 'naik' | 'turun' }[] }
  /** Baris (nomor 1-basis) yang harus terlihat setelah filter; null = tanpa filter aktif */
  | { c: 'filter'; terlihat: number[] | null }
  | { c: 'tabel'; meliputi: string; nama?: string }
  /** Aturan validasi harus menerima & menolak contoh berikut di sel `di` */
  | { c: 'validasi'; di: string; terima: (string | number)[]; tolak: (string | number)[]; pesanInput?: boolean }
  /** Baris/sel yang harus (tidak) tersorot format bersyarat, juga setelah mutasi */
  | { c: 'sorot'; ya: string[]; tidak: string[]; ubah?: Record<string, string | number | null> }
  | { c: 'pivot'; lembar?: string; baris?: string[]; kolom?: string[]; nilai: { kolom: string; ringkas: string }[]; /** label → nilai, mis. { 'Bogor|ATK': 120000, 'Total': 500000 } */ hasil?: Record<string, number>; segar?: boolean; tanpaSaring?: boolean }
  | { c: 'grafik'; jenis?: string[]; berjudul?: boolean; sumbuBernama?: boolean; mulaiNol?: boolean; kategori?: string; memuat?: string[]; pivot?: boolean }
  | { c: 'slicer'; bidang: string; menghubungkan?: number; pilih?: string[] | null }
  /** Tidak bisa diotomasi: tampil sebagai "belum dinilai" beserta rubrik */
  | { c: 'manual'; rubrik: string };

export interface JawabanKeliru {
  /** aksi yang dijalankan dari keadaan awal tugas */ aksi: Aksi[];
  kode: KodeKeliru;
  /** umpan balik spesifik: sebut buktinya di lembar + satu langkah perbaikan, tanpa membocorkan jawaban utuh */ umpan: string;
  /** area yang disorot sebagai bukti */ bukti?: string;
}
export type JenisTugas = 'dipandu' | 'mandiri' | 'transfer' | 'bukti' | 'tantangan' | 'proyek' | 'simulasi';
export interface Tugas {
  /** stabil: h06-p1-a (dipandu) | -b (mandiri) | -c (transfer) | h06-bukti | t-001 (tantangan) | pr1-1 … | sim-01-1 … */
  id: string; versi: number; jenis: JenisTugas; kompetensi: IdKompetensi;
  judul: string;
  /** satu kalimat kerja yang bisa ditampilkan di layar 360px, ≤ 140 karakter */ perintah: string;
  /** situasi singkat, 1–3 kalimat */ situasi?: string;
  buku: BukuJSON;
  /** sel aktif saat dibuka */ mulaiDi?: string;
  cek: Cek[];
  /** tepat lima, makin konkret; ke-4 memakai contoh dengan data lain; ke-5 solusi lengkap */ hint: [string, string, string, string, string];
  solusi: { aksi: Aksi[]; alasan: string };
  /** cara lain yang juga harus diterima */ alternatif?: Aksi[][];
  /** minimal satu (tugas rumus: minimal dua) */ keliru: JawabanKeliru[];
  /** perubahan data awal untuk membuat soal ulangan; acuan dihitung dari solusi. Bisa mengubah angka, label, bahkan konteks. */
  varian?: { nama: string; situasi?: string; ubah: Record<string, string | number | boolean | null> }[];
  /** ajakan menebak sebelum melihat hitungan ulang (setelah lulus) */
  prediksi?: { ubah: Record<string, string | number>; tanya: string; di: string };
  /** true bila hanya dapat dibuktikan di Excel asli */ excelAsli?: boolean;
}
export interface SoalKonsep {
  /** h06-p1-k1 */ id: string; versi: number; kompetensi: IdKompetensi; tanya: string;
  /** potongan lembar mini untuk soal membaca data */ data?: (string | number | null)[][];
  /** 3–4 opsi, tepat satu benar; setiap opsi punya alasan */ opsi: { teks: string; benar?: true; alasan: string }[];
}
export interface LangkahDemo { /** narasi ≤ 200 karakter */ kata: string; aksi?: Aksi; /** area yang disorot */ sorot?: string; /** minta pengguna menebak dulu */ tanya?: string }
export interface Rujukan { judul: string; url: string }
export interface Pelajaran {
  /** h06-p1 */ id: string; versi: number; hari: number; urut: 1 | 2 | 3 | 4 | 5;
  /** persis sama dengan topik di program.json */ topik: string;
  judul: string; kompetensi: IdKompetensi; prasyarat: string[];
  /** perilaku teramati, diawali kata kerja */ tujuan: string; menit: number;
  masalah: string;
  istilah: { istilah: string; arti: string; letak: string }[];
  /** 2–5 paragraf pendek; masing-masing diakhiri tindakan atau contoh konkret */ jelas: string[];
  demo: { buku: BukuJSON; langkah: LangkahDemo[] };
  tugas: [Tugas, Tugas, Tugas];
  kuis: [SoalKonsep, SoalKonsep];
  rujukan: Rujukan[];
  /** padanan pada Excel asli: menu/pintasan Windows, Mac, web */ diExcel?: string;
}
export interface Hari {
  hari: number; kasus: string; mode: 'latihan' | 'proyek' | 'ujian';
  /** cerita kasus kerja harian (dihitung sebagai satu dari 30 kasus kerja) */ cerita: string;
  pelajaran: [Pelajaran, Pelajaran, Pelajaran, Pelajaran, Pelajaran];
  bukti: Tugas;
  /** proyek hari 7/14/21/28 */ proyek?: Proyek;
  refleksi: string[];
}
export interface Proyek { id: string; judul: string; brief: string; serahan: string[]; tahap: Tugas[]; rubrik: { bidang: string; poin: number; bukti: string; manual?: boolean }[] }
export interface Kompetensi { id: IdKompetensi; nama: string; tingkat: 'pemula' | 'dasar' | 'menengah' | 'lanjutan' | 'siap-kerja'; bukti: string; hari: number[] }
