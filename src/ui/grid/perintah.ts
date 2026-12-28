import { hurufKolom, namaArea } from '@/inti/alamat';
import type { NamaIkon } from '../komponen/ikon';
import type { KendaliGrid } from './kendali';

/** Kelompok alat; kelas menampilkan sebagian supaya pemula tidak kewalahan. */
export type IdAlat = 'klip' | 'teks' | 'angka' | 'rata' | 'warna' | 'isi' | 'ukuran' | 'struktur' | 'data' | 'lembar' | 'cari' | 'analisis';
export const SEMUA_ALAT: IdAlat[] = ['analisis', 'klip', 'teks', 'angka', 'rata', 'warna', 'isi', 'ukuran', 'struktur', 'data', 'lembar', 'cari'];
/** Alat yang sudah dikenalkan sampai hari tertentu. */
export function alatHari(hari: number): IdAlat[] {
  const o: IdAlat[] = ['lembar'];
  if (hari >= 2) o.push('klip', 'ukuran', 'isi');
  if (hari >= 3) o.push('angka');
  if (hari >= 4) o.push('teks', 'rata', 'warna', 'struktur');
  if (hari >= 8) o.push('data');
  if (hari >= 13) o.push('cari');
  if (hari >= 4) o.unshift('analisis');
  return o;
}

export interface Perintah { label: string; ikon: NamaIkon; pintas?: string; jalan: (c: KendaliGrid) => void; konteks?: boolean; tanpaFokus?: boolean }
/** Salin/tempel lewat tombol: papan klip sistem bila diizinkan, selain itu papan klip internal. */
export function salinTombol(c: KendaliGrid, potong = false): void { const t = c.salin(potong); navigator.clipboard?.writeText(t).catch(() => undefined); c.info(potong ? 'Dipotong. Pilih tujuan, lalu Tempel.' : 'Disalin. Pilih tujuan, lalu Tempel.'); }
export async function tempelTombol(c: KendaliGrid, hanya?: 'nilai' | 'format' | 'rumus'): Promise<void> { let t: string | null = null; if (!c.salinan) { try { t = await navigator.clipboard.readText(); } catch { t = null; } } c.tempel(t, hanya); }
const dialog = (d: Parameters<KendaliGrid['bukaDialog']>[0]) => (c: KendaliGrid): void => c.bukaDialog(d);
export function urutkan(c: KendaliGrid, arah: 'naik' | 'turun', k = c.aktif.k): void { const a = c.areaData(); const f = c.l.meta.filter; const di = f ? f.area : namaArea(a); c.jalankan({ t: 'urut', di, kunci: [{ kolom: hurufKolom(k), arah }], kepala: true }); }
export const PERINTAH: Record<IdAlat, { judul: string; isi: Perintah[] }> = {
  klip: { judul: 'Salin dan tempel', isi: [
    { label: 'Potong', ikon: 'potong', pintas: 'Ctrl+X', jalan: (c) => salinTombol(c, true), konteks: true }, { label: 'Salin', ikon: 'salin', pintas: 'Ctrl+C', jalan: (c) => salinTombol(c), konteks: true }, { label: 'Tempel', ikon: 'tempel', pintas: 'Ctrl+V', jalan: (c) => void tempelTombol(c), konteks: true },
    { label: 'Tempel nilainya saja', ikon: 'tempel', jalan: (c) => void tempelTombol(c, 'nilai'), konteks: true }, { label: 'Tempel formatnya saja', ikon: 'tempel', jalan: (c) => void tempelTombol(c, 'format') }, { label: 'Tempel rumusnya saja', ikon: 'tempel', jalan: (c) => void tempelTombol(c, 'rumus') }, { label: 'Hapus isi', ikon: 'hapus', pintas: 'Delete', jalan: (c) => c.hapusIsi(), konteks: true }] },
  isi: { judul: 'Isi otomatis', isi: [{ label: 'Isi ke bawah', ikon: 'isiBawah', pintas: 'Ctrl+D', jalan: (c) => c.isiArah('bawah') }, { label: 'Isi ke kanan', ikon: 'isiBawah', pintas: 'Ctrl+R', jalan: (c) => c.isiArah('kanan') }] },
  teks: { judul: 'Teks', isi: [{ label: 'Tebal', ikon: 'tebal', pintas: 'Ctrl+B', jalan: (c) => c.alihkan('tebal') }, { label: 'Miring', ikon: 'miring', pintas: 'Ctrl+I', jalan: (c) => c.alihkan('miring') }, { label: 'Garis bawah', ikon: 'garisBawah', pintas: 'Ctrl+U', jalan: (c) => c.alihkan('garisBawah') }, { label: 'Bungkus teks', ikon: 'daftar', jalan: (c) => c.alihkan('bungkus') }] },
  angka: { judul: 'Angka', isi: [] },
  rata: { judul: 'Perataan', isi: [{ label: 'Rata kiri', ikon: 'kiriRata', jalan: (c) => c.gaya({ rata: 'kiri' }) }, { label: 'Rata tengah', ikon: 'tengahRata', jalan: (c) => c.gaya({ rata: 'tengah' }) }, { label: 'Rata kanan', ikon: 'kananRata', jalan: (c) => c.gaya({ rata: 'kanan' }) }, { label: 'Gabungkan sel', ikon: 'gabung', jalan: (c) => c.jalankan({ t: 'gabung', di: c.sesi.pilihan.area }) }, { label: 'Pisahkan sel', ikon: 'gabung', jalan: (c) => c.jalankan({ t: 'pisah', di: c.sesi.pilihan.area }) }] },
  warna: { judul: 'Warna dan garis', isi: [{ label: 'Warna…', ikon: 'isian', jalan: dialog('warna'), tanpaFokus: true }, { label: 'Garis tepi…', ikon: 'batas', jalan: dialog('batas'), tanpaFokus: true }, { label: 'Hapus format', ikon: 'silang', jalan: (c) => c.jalankan({ t: 'hapusFormat', di: c.sesi.pilihan.area }) }] },
  ukuran: { judul: 'Lebar dan tinggi', isi: [{ label: 'Lebar kolom…', ikon: 'layar', pintas: 'Alt+Shift+→', jalan: dialog('lebar'), konteks: true, tanpaFokus: true }, { label: 'Tinggi baris…', ikon: 'layar', jalan: dialog('tinggi'), tanpaFokus: true }] },
  struktur: { judul: 'Baris dan kolom', isi: [
    { label: 'Sisipkan baris di atas', ikon: 'plus', jalan: (c) => { const a = c.areaTerbatas(); c.jalankan({ t: 'sisipBaris', di: a.b1 + 1, banyak: a.b2 - a.b1 + 1 }); }, konteks: true }, { label: 'Hapus baris', ikon: 'minus', jalan: (c) => { const a = c.areaTerbatas(); c.jalankan({ t: 'hapusBaris', di: a.b1 + 1, banyak: a.b2 - a.b1 + 1 }); }, konteks: true },
    { label: 'Sisipkan kolom di kiri', ikon: 'plus', jalan: (c) => { const a = c.areaTerbatas(); c.jalankan({ t: 'sisipKolom', di: hurufKolom(a.k1), banyak: a.k2 - a.k1 + 1 }); }, konteks: true }, { label: 'Hapus kolom', ikon: 'minus', jalan: (c) => { const a = c.areaTerbatas(); c.jalankan({ t: 'hapusKolom', di: hurufKolom(a.k1), banyak: a.k2 - a.k1 + 1 }); }, konteks: true },
    { label: 'Bekukan di atas dan kiri sel aktif', ikon: 'beku', jalan: (c) => c.jalankan({ t: 'beku', di: c.sesi.pilihan.di }) }, { label: 'Lepas pembekuan', ikon: 'beku', jalan: (c) => c.jalankan({ t: 'beku', di: 'A1' }) }] },
  data: { judul: 'Data', isi: [{ label: 'Urutkan naik', ikon: 'urutNaik', jalan: (c) => urutkan(c, 'naik') }, { label: 'Urutkan turun', ikon: 'urutTurun', jalan: (c) => urutkan(c, 'turun') }, { label: 'Urutkan bertingkat…', ikon: 'urutNaik', jalan: dialog('urut'), tanpaFokus: true },
    { label: 'Pasang atau lepas saringan', ikon: 'saring', jalan: (c) => c.jalankan(c.l.meta.filter ? { t: 'filterMati' } : { t: 'filter', di: namaArea(c.areaData()), syarat: {} }) }, { label: 'Tampilkan semua baris', ikon: 'saring', jalan: (c) => c.jalankan({ t: 'filterReset' }) }, { label: 'Jadikan tabel…', ikon: 'tabel', jalan: dialog('tabel'), tanpaFokus: true }, { label: 'Aturan isian…', ikon: 'daftar', jalan: dialog('validasi'), tanpaFokus: true }] },
  lembar: { judul: 'Lembar', isi: [] },
  analisis: { judul: 'Berkas dan analisis', isi: [
    { label: 'Impor atau ekspor CSV / XLSX…', ikon: 'tempel', jalan: dialog('berkas'), tanpaFokus: true },
    { label: 'Beri nama rentang…', ikon: 'daftar', jalan: dialog('nama'), tanpaFokus: true },
    { label: 'Format bersyarat…', ikon: 'isian', jalan: dialog('sorot'), tanpaFokus: true },
    { label: 'PivotTable…', ikon: 'tabel', jalan: dialog('pivot'), tanpaFokus: true },
    { label: 'Segarkan semua pivot', ikon: 'ulangi', jalan: (c) => { if (c.jalankan({ t: 'segarkan' }).ok) c.info('Pivot disegarkan.'); } },
    { label: 'Grafik dan PivotChart…', ikon: 'layar', jalan: dialog('grafik'), tanpaFokus: true },
    { label: 'Penyaring pivot (Slicer)…', ikon: 'saring', jalan: dialog('slicer'), tanpaFokus: true }
  ] },
  cari: { judul: 'Cari', isi: [{ label: 'Cari dan ganti…', ikon: 'cari', jalan: dialog('cari'), tanpaFokus: true }] },
};
export const FORMAT_ANGKA: { nama: string; fmt: string }[] = [{ nama: 'Umum', fmt: '' }, { nama: 'Angka', fmt: '#,##0' }, { nama: 'Dua desimal', fmt: '#,##0.00' }, { nama: 'Rupiah', fmt: '"Rp"#,##0' }, { nama: 'Persen', fmt: '0%' }, { nama: 'Persen, 1 desimal', fmt: '0.0%' }, { nama: 'Tanggal', fmt: 'dd/mm/yyyy' }, { nama: 'Tanggal panjang', fmt: 'd mmmm yyyy' }, { nama: 'Teks', fmt: '@' }];
