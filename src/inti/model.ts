import type { Area } from './alamat';
import type { NilaiJSON } from './nilai';

export interface Batas { atas?: boolean; bawah?: boolean; kiri?: boolean; kanan?: boolean }
export interface Gaya {
  /** kode format angka Excel, mis. `"Rp"#,##0`, `0%`, `dd/mm/yyyy`, `@` (teks) */
  fmt?: string; tebal?: boolean; miring?: boolean; garisBawah?: boolean;
  rata?: 'kiri' | 'tengah' | 'kanan'; rataV?: 'atas' | 'tengah' | 'bawah';
  warna?: string; latar?: string; batas?: Batas; bungkus?: boolean; ukuran?: number;
}
export interface Tabel { nama: string; area: string; /** baris total aktif */ total?: boolean }
export type OpBanding = 'antara' | 'bukanAntara' | '=' | '<>' | '>' | '<' | '>=' | '<=';
export interface Validasi {
  di: string; jenis: 'daftar' | 'bulat' | 'desimal' | 'tanggal' | 'panjang' | 'rumus';
  op?: OpBanding;
  /** daftar: "Lunas,Tempo" atau "=$F$2:$F$4"; lainnya: angka/rumus */
  a: string; b?: string;
  bolehKosong?: boolean;
  judulInput?: string; pesanInput?: string; judulGalat?: string; pesanGalat?: string;
  gayaGalat?: 'tolak' | 'peringatan' | 'info';
}
export interface FormatBersyarat {
  di: string;
  /** Rumus relatif terhadap sel kiri-atas `di`, atau pembanding nilai */
  aturan: { jenis: 'rumus'; rumus: string } | { jenis: 'nilai'; op: OpBanding; a: string; b?: string } | { jenis: 'teksMemuat'; teks: string } | { jenis: 'duplikat' } | { jenis: 'skala'; dari: string; ke: string } | { jenis: 'batang'; warna: string };
  gaya: Pick<Gaya, 'warna' | 'latar' | 'tebal'>;
}
export type SyaratFilter = { jenis: 'daftar'; nilai: string[] } | { jenis: 'banding'; op: Exclude<OpBanding, 'antara' | 'bukanAntara'>; a: NilaiJSON } | { jenis: 'antara'; a: number; b: number } | { jenis: 'memuat'; teks: string };
/** `kolom` = huruf kolom lembar */
export interface FilterOtomatis { area: string; syarat: Record<string, SyaratFilter> }
export type Ringkas = 'SUM' | 'COUNT' | 'COUNTA' | 'AVERAGE' | 'MIN' | 'MAX';
export interface NilaiPivot { kolom: string; ringkas: Ringkas; label?: string; tampil?: 'nilai' | 'persenTotal' }
/** Simulasi pivot: hasil dibekukan saat `segarkan`, meniru cache pivot Excel. Bukan PivotTable native. */
export interface Pivot {
  id: string; /** area (boleh berlembar) atau nama tabel */ sumber: string;
  di: string; baris: string[]; kolom: string[]; nilai: NilaiPivot[];
  saring: Record<string, string[]>;
  /** kelompokkan bidang tanggal */ kelompok?: Record<string, 'bulan' | 'kuartal' | 'tahun'>;
  /** salinan data sumber saat terakhir disegarkan */ tembolok?: { kepala: string[]; data: NilaiJSON[][] };
  /** area yang sedang ditempati hasil */ area?: string;
}
export interface Grafik {
  id: string; jenis: 'kolom' | 'batang' | 'garis' | 'lingkaran' | 'area' | 'sebar' | 'kombinasi';
  judul: string; kategori: string; seri: { nama: string; nilai: string; sebagai?: 'kolom' | 'garis' }[];
  /** bila terisi, grafik mengikuti pivot (PivotChart simulasi) */ pivot?: string;
  sumbuX?: string; sumbuY?: string; labelData?: boolean; mulaiNol?: boolean; di: string;
}
export interface Slicer { id: string; judul: string; /** id pivot yang dihubungkan */ pivot: string[]; /** atau nama tabel */ tabel?: string; bidang: string; pilih: string[] | null; di: string }
export interface MetaLembar {
  lebar: Record<number, number>; tinggi: Record<number, number>; gabung: string[]; tabel: Tabel[]; validasi: Validasi[]; cf: FormatBersyarat[];
  filter: FilterOtomatis | null; pivot: Pivot[]; grafik: Grafik[]; slicer: Slicer[]; beku: { b: number; k: number }; barisSembunyi: number[]; sembunyi?: boolean;
}
export const metaKosong = (): MetaLembar => ({ lebar: {}, tinggi: {}, gabung: [], tabel: [], validasi: [], cf: [], filter: null, pivot: [], grafik: [], slicer: [], beku: { b: 0, k: 0 }, barisSembunyi: [] });

/** Bentuk simpan. `s` memetakan alamat → [isi, gaya?]; string berawalan `=` pada `f` adalah rumus. */
export interface SelJSON { v?: NilaiJSON; f?: string; g?: Gaya }
export interface LembarJSON { nama: string; sel: Record<string, SelJSON>; meta?: Partial<MetaLembar> }
export interface BukuJSON { versi: 1; lembar: LembarJSON[]; aktif: number; nama?: Record<string, string> }
export type { Area };
