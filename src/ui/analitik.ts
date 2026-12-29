import type { IdKompetensi, KodeKeliru } from '@/kontrak/konten';
import type { Percobaan } from '@/kontrak/progres';
import { KOMPETENSI } from '@/konten/kompetensi';
import { PETA } from '@/konten/indeks';
import { jadwal } from './kelas/ulasan';
import { buktiLulus, idPelajaran, rangkum, statusPelajaran } from './kemajuan';
import { hariLokal } from './simpan';

export interface Statistik {
  total: number; lulus: number; menit: number; hariSelesai: number; pelajaranSelesai: number;
  tantanganLulus: number; ulasanJatuhTempo: number; tanpaPetunjuk: number;
}
const LATIHAN = /^t-\d+$/;

export function statistik(riwayat: Percobaan[]): Statistik {
  const k = rangkum(riwayat), hariIni = hariLokal();
  const hariSelesai = PETA.filter((h) => h.topik.every((_, i) => statusPelajaran(idPelajaran(h.hari, i + 1), k) === 'selesai') && buktiLulus(h.hari, k)).length;
  const pelajaranSelesai = PETA.reduce((n, h) => n + h.topik.filter((_, i) => statusPelajaran(idPelajaran(h.hari, i + 1), k) === 'selesai').length, 0);
  return {
    total: riwayat.length, lulus: riwayat.filter((p) => p.lulus).length,
    menit: Math.round(riwayat.reduce((n, p) => n + p.aktifMs, 0) / 60000),
    hariSelesai, pelajaranSelesai,
    tantanganLulus: [...k.lulus].filter((id) => LATIHAN.test(id)).length,
    ulasanJatuhTempo: jadwal(riwayat).filter((x) => x.jatuhTempo <= hariIni).length,
    tanpaPetunjuk: riwayat.filter((p) => p.lulus && p.hint === 0).length,
  };
}

export interface Kemampuan { id: IdKompetensi; nama: string; lulus: number; dicoba: number; persen: number }
export function kemampuan(riwayat: Percobaan[]): Kemampuan[] {
  return KOMPETENSI.map((k) => {
    const p = riwayat.filter((x) => x.kompetensi === k.id), lulus = new Set(p.filter((x) => x.lulus).map((x) => x.tugas)).size;
    return { id: k.id, nama: k.nama, lulus, dicoba: p.length, persen: p.length ? Math.round((p.filter((x) => x.lulus).length / p.length) * 100) : 0 };
  }).filter((x) => x.dicoba > 0).sort((a, b) => b.lulus - a.lulus || a.nama.localeCompare(b.nama));
}

export interface Capaian { id: string; judul: string; syarat: string; capai: boolean }
export function capaian(riwayat: Percobaan[]): Capaian[] {
  const s = statistik(riwayat), k = rangkum(riwayat);
  return [
    { id: 'langkah', judul: 'Langkah pertama', syarat: 'Selesaikan satu latihan', capai: s.lulus > 0 },
    { id: 'tanpa-petunjuk', judul: 'Mandiri', syarat: 'Benar tanpa membuka petunjuk', capai: s.tanpaPetunjuk > 0 },
    { id: 'hari-1', judul: 'Hari pertama tuntas', syarat: 'Tuntaskan hari 1 termasuk bukti mandiri', capai: buktiLulus(1, k) },
    { id: 'tiga-hari', judul: 'Tiga hari', syarat: 'Tuntaskan tiga hari', capai: s.hariSelesai >= 3 },
    { id: 'sepekan', judul: 'Sepekan penuh', syarat: 'Tuntaskan tujuh hari', capai: s.hariSelesai >= 7 },
    { id: 'sepuluh-hari', judul: 'Sepuluh hari', syarat: 'Tuntaskan sepuluh hari', capai: s.hariSelesai >= 10 },
    { id: 'separuh', judul: 'Separuh jalan', syarat: 'Tuntaskan lima belas hari', capai: s.hariSelesai >= 15 },
    { id: 'tiga-puluh', judul: 'Tiga puluh hari', syarat: 'Tuntaskan seluruh 30 hari', capai: s.hariSelesai >= 30 },
    { id: 'tantangan-10', judul: 'Sepuluh tantangan', syarat: 'Selesaikan 10 tantangan', capai: s.tantanganLulus >= 10 },
    { id: 'tantangan-50', judul: 'Lima puluh tantangan', syarat: 'Selesaikan 50 tantangan', capai: s.tantanganLulus >= 50 },
    { id: 'simulasi', judul: 'Simulasi pertama', syarat: 'Lulus satu tahap simulasi', capai: [...k.lulus].some((id) => id.startsWith('sim-')) },
    { id: 'ulasan', judul: 'Ulasan tertib', syarat: 'Selesaikan satu jadwal ulasan', capai: riwayat.some((p) => p.konteks === 'ulasan' && p.lulus) },
    { id: 'jam', judul: 'Satu jam berlatih', syarat: 'Kumpulkan 60 menit belajar aktif', capai: s.menit >= 60 },
  ];
}

export const NAMA_KELIRU: Partial<Record<KodeKeliru, string>> = {
  'sel-salah': 'Sel tujuan meleset', 'judul-tertimpa': 'Judul tertimpa', 'data-berubah': 'Data lain ikut berubah', 'belum-diisi': 'Jawaban belum diisi',
  'tipe-teks': 'Angka tersimpan sebagai teks', 'tipe-salah': 'Tipe data salah', 'nilai-tempel': 'Nilai diketik tetap', 'nilai-salah': 'Nilai belum tepat',
  'rentang-kurang': 'Rentang kurang', 'rentang-lebih': 'Rentang berlebih', 'total-ikut': 'Total ikut terhitung', 'referensi-bergeser': 'Referensi bergeser',
  'referensi-terkunci': 'Kunci referensi salah', 'referensi-salah': 'Referensi salah', 'operator-salah': 'Operator salah', 'urutan-operasi': 'Urutan operasi salah',
  'fungsi-salah': 'Fungsi tidak sesuai', 'fungsi-diminta': 'Fungsi yang diminta belum dipakai', 'argumen-tertukar': 'Argumen tertukar',
  'batas-inklusif': 'Batas tidak inklusif', 'syarat-kurang': 'Syarat kurang', 'syarat-salah': 'Syarat salah', 'kosong-vs-nol': 'Kosong dibedakan dari nol',
  'pencarian-kira': 'Pencarian mendekati', 'tidak-ditangani': 'Kasus khusus belum ditangani', 'galat-disembunyikan': 'Galat disembunyikan', galat: 'Rumus menghasilkan galat',
  urutan: 'Urutan salah', 'baris-terpisah': 'Pasangan baris terpisah', 'spill-terhalang': 'Hasil tumpahan terhalang', 'format-salah': 'Format salah',
  'format-sebagai-teks': 'Format teks pada angka', spasi: 'Spasi berlebih', 'posisi-karakter': 'Posisi karakter salah', 'tanggal-salah': 'Tanggal salah',
  'ringkasan-salah': 'Ringkasan tidak cocok', 'belum-segar': 'Ringkasan belum disegarkan', 'filter-tersisa': 'Saringan masih aktif', 'visual-salah': 'Visual menyesatkan',
  'aturan-kurang': 'Aturan belum lengkap', siklus: 'Rumus merujuk dirinya sendiri', lain: 'Perlu diperiksa',
};

export interface ButirKesalahan { kode: KodeKeliru; nama: string; jumlah: number }
export function ringkasKesalahan(riwayat: Percobaan[]): ButirKesalahan[] {
  const m = new Map<KodeKeliru, number>();
  for (const p of riwayat) for (const k of p.keliru) m.set(k, (m.get(k) ?? 0) + 1);
  return [...m].map(([kode, jumlah]) => ({ kode, nama: NAMA_KELIRU[kode] ?? kode, jumlah })).sort((a, b) => b.jumlah - a.jumlah);
}
