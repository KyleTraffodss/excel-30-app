import type { Simpul } from '../pengurai';
import type { Area } from '../alamat';
import { apakahGalat, galat, keAngka, type Galat, type Larik, type Nilai } from '../nilai';
import type { Mesin, LembarKerja } from '../mesin';

/** Rujukan ke sel: dipertahankan agar SUMIF/OFFSET/ROW tahu alamatnya. */
export class Rujukan { constructor(readonly lembar: LembarKerja, readonly area: Area) {} }
export class FungsiLambda { constructor(readonly param: string[], readonly badan: Simpul, readonly lingkup: Lingkup) {} }
export type Lingkup = ReadonlyMap<string, Hasil>;
export type Hasil = Nilai | Larik | Rujukan | FungsiLambda;
export interface Konteks {
  mesin: Mesin; lembar: LembarKerja; b: number; k: number; lingkup: Lingkup;
  /** Ubah rujukan/skalar menjadi larik 2D. */
  larik(h: Hasil): Larik;
  /** Ambil satu nilai; larik besar diambil elemen kiri-atas. */
  tunggal(h: Hasil): Nilai;
  hitung(s: Simpul | null, lingkup?: Lingkup): Hasil;
  panggil(f: FungsiLambda, arg: Hasil[]): Hasil;
}
/**
 * Huruf param: `s` skalar (otomatis diangkat ke larik), `a` larik nilai, `r` mentah (Rujukan bila referensi), `l` simpul malas.
 * Bila argumen lebih banyak dari pola, `ulang` huruf terakhir diulang.
 * Argumen yang tidak ditulis = undefined; argumen kosong (dua pemisah berdempetan) = null.
 */
export interface DefFungsi {
  min: number; maks: number; param: string; ulang?: number;
  /** jangan rambatkan galat dari argumen `s` secara otomatis */ terimaGalat?: boolean;
  /** dihitung ulang setiap kali */ goyah?: boolean;
  /** bergantung pada baris yang disembunyikan filter */ pekaFilter?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  f: (arg: any, c: Konteks) => Hasil;
}
export const FUNGSI = new Map<string, DefFungsi>();
export function daftarkan(d: Record<string, DefFungsi>): void { for (const [n, x] of Object.entries(d)) FUNGSI.set(n, x); }

/** Kumpulkan angka ala SUM: di dalam rujukan/larik hanya angka asli; literal dipaksa. Galat pertama dikembalikan. */
export function kumpulAngka(arg: Hasil[], c: Konteks): number[] | Galat {
  const out: number[] = [];
  for (const a of arg) {
    if (a === undefined) continue;
    if (a instanceof Rujukan || Array.isArray(a)) {
      for (const brs of c.larik(a)) for (const v of brs) { if (typeof v === 'number') out.push(v); else if (apakahGalat(v)) return v; }
    } else { const n = keAngka(c.tunggal(a)); if (apakahGalat(n)) return n; out.push(n); }
  }
  return out;
}
export const NA = (s = ''): Galat => galat('#N/A', s);
