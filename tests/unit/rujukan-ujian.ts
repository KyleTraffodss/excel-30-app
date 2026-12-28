/** Penyelesaian rujukan berbasis rumus untuk ujian. Hanya untuk tes; tidak pernah diimpor aplikasi. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Aksi } from '@/inti/aksi';
import type { BukuJSON } from '@/inti/model';
import { Sesi } from '@/inti/sesi';
import type { VarianUjian } from '@/kontrak/ujian';
import { bukuUjian, PANDUAN } from '@/ujian';

const akar = fileURLToPath(new URL('../../', import.meta.url));
export const sumber = (v: VarianUjian): { produk: string; transaksi: string } => ({ produk: readFileSync(`${akar}public/ujian/${v}/produk.csv`, 'utf8'), transaksi: readFileSync(`${akar}public/ujian/${v}/transaksi.csv`, 'utf8') });
export interface Kunci { mentah: number; duplikat: number; karantina: string[]; valid: number; cabang: Record<string, [number, number]>; bulan: Record<string, [number, number]>; terbaik: string; omzet: number; laba_kotor: number }
export const kunci = (v: VarianUjian): Kunci => JSON.parse(readFileSync(`${akar}server/kunci/kunci_${v}.json`, 'utf8')) as Kunci;
export const MEMO = 'Keputusan 1 dan 2 beserta angka pendukung dan batasnya.';
export interface Ubahan { tanpaDedup?: boolean; skuAsal?: boolean; tanpaKonflik?: boolean; tanpaPengamanNol?: boolean }
export function kerjakan(v: VarianUjian, o: Ubahan = {}, d = sumber(v)): Sesi {
  const s = new Sesi(bukuUjian(d.produk, d.transaksi, v)), n = d.transaksi.trim().split(/\r?\n/).length; const jalan = (a: Aksi): void => { const h = s.jalankan(a); if (!h.ok) throw new Error(`${JSON.stringify(a)} ${h.pesan}`); }; const isi = (lembar: string, di: string, ketik: string): void => jalan({ t: 'isi', lembar, di, ketik });
  const R = (k: string): string => `Bersih!$${k}$2:$${k}$${n}`;
  jalan({ t: 'isiBanyak', lembar: 'Bersih', di: 'A1', baris: [['id', 'tanggal', 'cabang', 'sku', 'unit', 'isi', 'status', 'harga', 'modal', 'omzet', 'laba', 'bulan'], ['=transaksi!A2', '=transaksi!B2', '=PROPER(TRIM(transaksi!C2))', '=UPPER(TRIM(transaksi!D2))', '=transaksi!E2', '=B2&"|"&C2&"|"&D2&"|"&transaksi!E2',
    `=${o.tanpaKonflik ? 'IF(FALSE,""' : `IF(COUNTIFS($A$2:$A$${n},A2,$F$2:$F$${n},"<>"&F2)>0,"Konflik: isi berbeda"`},${o.tanpaDedup ? 'IF(FALSE,""' : 'IF(COUNTIF($A$2:A2,A2)>1,"Salinan"'},IF(${o.skuAsal ? 'FALSE' : 'ISNA(MATCH(D2,produk!$A$2:$A$7,0))'},"SKU tidak terdaftar",IF(OR(NOT(ISNUMBER(transaksi!E2)),E2<=0,E2<>INT(E2)),"Kuantitas tidak sah","Valid"))))`,
    '=IF(G2="Valid",XLOOKUP(D2,produk!$A$2:$A$7,produk!$D$2:$D$7,5000),0)', '=IF(G2="Valid",XLOOKUP(D2,produk!$A$2:$A$7,produk!$C$2:$C$7,3000),0)', '=E2*H2', '=J2-E2*I2', '=TEXT(B2,"yyyy-mm")']] });
  jalan({ t: 'isiOtomatis', lembar: 'Bersih', dari: 'A2:L2', ke: `A2:L${n}` });
  isi('Pengecualian', 'A2', `=FILTER(${R('A')},(${R('G')}<>"Valid")*(${R('G')}<>"Salinan"))`); isi('Pengecualian', 'B2', `=FILTER(${R('G')},(${R('G')}<>"Valid")*(${R('G')}<>"Salinan"))`);
  const mg = (b: number): string => (o.tanpaPengamanNol ? `=C${b}/B${b}` : `=IF(B${b}=0,"Belum ada omzet",C${b}/B${b})`);
  jalan({ t: 'isiBanyak', lembar: 'Jawaban', di: 'B4', baris: [[`=ROWS(transaksi!A2:A${n})`], [`=COUNTIF(${R('G')},"Salinan")`], [`=IF(COUNTIF(${R('G')},"Konflik*")=0,0,ROWS(UNIQUE(FILTER(${R('A')},LEFT(${R('G')},7)="Konflik"))))`], [`=ROWS(UNIQUE(FILTER(${R('A')},(${R('G')}<>"Valid")*(${R('G')}<>"Salinan"))))`], [`=COUNTIF(${R('G')},"Valid")`]] });
  isi('Jawaban', 'B11', `=SUMIFS(${R('J')},${R('G')},"Valid")`); isi('Jawaban', 'B12', `=SUMIFS(${R('K')},${R('G')},"Valid")`); isi('Jawaban', 'B13', o.tanpaPengamanNol ? '=B12/B11' : '=IF(B11=0,"Belum ada omzet",B12/B11)'); isi('Jawaban', 'B14', '=INDEX(A18:A21,MATCH(MAX(C18:C21),C18:C21,0))');
  isi('Jawaban', 'A18', `=SORT(UNIQUE(${R('C')}))`); for (const [a, b, k] of [[18, 21, 'C'], [25, 27, 'L']] as const) for (let i = a; i <= b; i++) { isi('Jawaban', `B${i}`, `=SUMIFS(${R('J')},${R(k)},A${i})`); isi('Jawaban', `C${i}`, `=SUMIFS(${R('K')},${R(k)},A${i})`); isi('Jawaban', `D${i}`, mg(i)); }
  for (let i = 31; i <= 33; i++) { isi('Jawaban', `B${i}`, `=XLOOKUP(A${i},produk!$A$2:$A$7,produk!$D$2:$D$7,"Tidak terdaftar")`); isi('Jawaban', `C${i}`, `=XLOOKUP(A${i},produk!$A$2:$A$7,produk!$C$2:$C$7,"Tidak terdaftar")`); }
  isi('Petunjuk', PANDUAN, 'Tempel data baru di lembar transaksi, lalu buka Dashboard dan segarkan pivot.');
  jalan({ t: 'grafik', lembar: 'Dashboard', grafik: { id: 'g1', jenis: 'garis', judul: 'Omzet per bulan 2026', kategori: 'Jawaban!A25:A27', seri: [{ nama: 'Omzet', nilai: 'Jawaban!B25:B27' }], di: 'A20' } });
  // Pivot dipasang langsung supaya tes ini tidak bergantung pada penyaji pivot.
  const l = s.cari('Dashboard'); s.meta(l, { pivot: [{ id: 'p1', sumber: `Bersih!A1:L${n}`, di: 'A3', baris: ['cabang'], kolom: [], nilai: [{ kolom: 'laba', ringkas: 'SUM' }], saring: {}, tembolok: { kepala: ['cabang'], data: [['Bogor']] } }], slicer: [{ id: 's1', judul: 'Bulan', pivot: ['p1'], bidang: 'bulan', pilih: null, di: 'F3' }] });
  return s;
}
export const serahan = (s: Sesi | BukuJSON, v: VarianUjian, percobaan = 'uji') => ({ percobaan, varian: v, buku: s instanceof Sesi ? s.keBuku() : s, memo: MEMO, sumber: 'simulator' as const });
