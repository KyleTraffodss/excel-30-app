/** Buku kerja ujian. Label di lembar Jawaban tetap; pelajar mengisi kolom jawaban dengan rumus yang menaut ke analisisnya. */
import type { BukuJSON, Gaya, LembarJSON, MetaLembar, SelJSON } from '@/inti/model';
import { serialDari } from '@/inti/nilai';
import type { VarianUjian } from '@/kontrak/ujian';
import { bacaProduk, bacaTransaksi } from './acuan';

export const LEMBAR_UJIAN = ['Petunjuk', 'transaksi', 'produk', 'Bersih', 'Pengecualian', 'Analisis', 'Dashboard', 'Jawaban'] as const;
export const BULAN_UJIAN = ['2026-01', '2026-02', '2026-03'];
/** Alamat tetap di lembar Jawaban. */
export const JAWAB = { mentah: 'B4', salinan: 'B5', konflik: 'B6', karantina: 'B7', valid: 'B8', omzet: 'B11', laba: 'B12', margin: 'B13', terbaik: 'B14', cabang: { awal: 18, banyak: 4 }, bulan: { awal: 25 }, cari: { awal: 31 } } as const;
export const SKU_UJI = ['P04', 'P02', 'P98'];
export const PANDUAN = 'A24';
const K: Gaya = { tebal: true, latar: '#e7f2ec' }, J: Gaya = { tebal: true, ukuran: 14 }, I: Gaya = { latar: '#fff8df' };

export function bukuUjian(produkCsv: string, transaksiCsv: string, varian: VarianUjian): BukuJSON {
  const p = bacaProduk(produkCsv), t = bacaTransaksi(transaksiCsv); const lembar = (nama: string, sel: Record<string, SelJSON>, meta: Partial<MetaLembar> = {}): LembarJSON => ({ nama, sel, meta }); const kepala = (h: string[]): Record<string, SelJSON> => Object.fromEntries(h.map((v, i) => [`${String.fromCharCode(65 + i)}1`, { v, g: K }]));
  const petunjuk = [`Ujian akhir • versi ${varian}`, 'Pimpinan ingin tahu cabang mana yang menghasilkan laba kotor paling tinggi dan bulan mana yang perlu mendapat perhatian. Laporanmu harus tetap benar setelah data dikoreksi.', '', 'Kebijakan data',
    '1. Biarkan lembar transaksi dan produk seperti aslinya. Kerjakan perapian di lembar Bersih.', '2. Salinan dengan ID dan isi yang sama dihitung sekali. Catat jumlah salinannya.', '3. ID sama tetapi isinya berbeda adalah konflik. Tahan semua barisnya di Pengecualian; jangan memilih salah satu.', '4. Rapikan spasi tepi dan huruf besar-kecil pada cabang serta SKU.', '5. Tahan baris dengan SKU yang tidak ada di produk, atau kuantitas kosong, nol, negatif, atau pecahan. Jangan menebak harga.', '6. Di Pengecualian, tulis ID di kolom A dan alasannya di kolom B mulai baris 2.',
    '7. Omzet = unit × harga jual. Laba kotor = omzet − unit × modal. Margin = total laba kotor dibagi total omzet pada data yang sedang tampil. Siapkan hasil bila pembaginya nol.', '8. Di Dashboard, buat pivot, tren bulanan, peringkat cabang, dan kontrol saringan yang bisa dikosongkan lagi. Serahkan dalam keadaan tanpa saringan.', '9. Di Jawaban, isi sel berlatar kuning dengan rumus yang menaut ke analisismu. Angka ketikan tidak dihitung.', '10. Tulis memo: dua keputusan yang didukung angka, beserta batas penafsirannya.', '',
    'Cara penilai menguji', 'Penilai mengubah satu kuantitas, menambah kasus baru, dan mengacak urutan produk pada salinan, lalu menyegarkan pivot. Laporanmu harus ikut berubah.', 'Menyegarkan pivot: klik pivot, lalu pilih Segarkan (Refresh). Pivot tidak berubah sendiri saat data sumber berubah.', 'Kamu boleh berhenti sebentar. Pekerjaanmu disimpan dan bisa dilanjutkan.', '', 'Panduan untuk pemakai laporanmu', 'Tulis di sel berlatar kuning di bawah ini: cara memasukkan data baru dan cara menyegarkan laporan.'];
  const sp: Record<string, SelJSON> = {}; petunjuk.forEach((v, i) => { if (v) sp[`A${i + 1}`] = { v, g: i === 0 ? J : ['Kebijakan data', 'Cara penilai menguji', 'Panduan untuk pemakai laporanmu'].includes(v) ? K : { bungkus: true } }; }); sp[PANDUAN] = { g: { ...I, bungkus: true } };
  const st = kepala(['id', 'tanggal', 'cabang', 'sku', 'qty']); t.forEach((x, i) => { const b = i + 2, [y, m, d] = x.tanggal.split('-').map(Number); st[`A${b}`] = { v: x.id }; st[`B${b}`] = { v: serialDari(y!, m!, d!), g: { fmt: 'yyyy-mm-dd' } }; st[`C${b}`] = { v: x.cabang }; st[`D${b}`] = { v: x.sku }; if (x.qty !== null) st[`E${b}`] = { v: x.qty }; });
  const spr = kepala(['sku', 'produk', 'modal_unit', 'harga_unit']); p.forEach((x, i) => { const b = i + 2; spr[`A${b}`] = { v: x.sku }; spr[`B${b}`] = { v: x.produk }; spr[`C${b}`] = { v: x.modal, g: { fmt: '"Rp"#,##0' } }; spr[`D${b}`] = { v: x.harga, g: { fmt: '"Rp"#,##0' } }; });
  const s: Record<string, SelJSON> = { A1: { v: 'Jawaban', g: J } }; const baris = (b: number, isi: (string | null)[], g?: Gaya): void => isi.forEach((v, i) => { const a = `${String.fromCharCode(65 + i)}${b}`; s[a] = v === null ? { g: I } : { v, ...(g ? { g } : {}) }; });
  baris(3, ['Rekonsiliasi baris', 'Jumlah'], K); ['Baris mentah', 'Baris salinan yang dibuang', 'ID berkonflik', 'ID di pengecualian', 'Baris valid'].forEach((v, i) => baris(4 + i, [v, null]));
  baris(10, ['Ringkasan', 'Hasil'], K); ['Total omzet', 'Total laba kotor', 'Margin kotor', 'Cabang dengan laba kotor tertinggi'].forEach((v, i) => baris(11 + i, [v, null]));
  baris(17, ['Cabang (tulis nama yang sudah rapi)', 'Omzet', 'Laba kotor', 'Margin'], K); for (let i = 0; i < 4; i++) baris(18 + i, [null, null, null, null]);
  baris(24, ['Bulan', 'Omzet', 'Laba kotor', 'Margin'], K); BULAN_UJIAN.forEach((v, i) => baris(25 + i, [v, null, null, null]));
  baris(30, ['Uji pencarian: SKU', 'Harga jual', 'Modal'], K); SKU_UJI.forEach((v, i) => baris(31 + i, [v, null, null])); s.A35 = { v: 'Bila SKU tidak ada di produk, tampilkan keterangan, bukan angka atau galat.' };
  return { versi: 1, aktif: 0, lembar: [lembar('Petunjuk', sp, { lebar: { 0: 640 } }), lembar('transaksi', st, { beku: { b: 1, k: 0 } }), lembar('produk', spr), lembar('Bersih', {}), lembar('Pengecualian', kepala(['id', 'alasan']), { lebar: { 1: 260 } }), lembar('Analisis', {}), lembar('Dashboard', {}), lembar('Jawaban', s, { lebar: { 0: 280, 1: 130, 2: 130 } })] };
}
