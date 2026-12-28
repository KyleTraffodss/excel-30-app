/** Nilai bertipe di dalam sel. `null` = benar-benar kosong; '' = teks kosong. */
export type KodeGalat = '#REF!' | '#DIV/0!' | '#VALUE!' | '#N/A' | '#NAME?' | '#SPILL!' | '#NUM!' | '#NULL!' | '#CALC!' | '#SIKLUS!';

export class Galat {
  constructor(readonly kode: KodeGalat, readonly rincian: string = '') {}
  toString(): string { return this.kode; }
}
export type Nilai = number | string | boolean | null | Galat;
/** Larik 2D [baris][kolom]; selalu persegi panjang dan tidak pernah kosong. */
export type Larik = Nilai[][];

export const galat = (kode: KodeGalat, rincian = ''): Galat => new Galat(kode, rincian);
export const apakahGalat = (v: unknown): v is Galat => v instanceof Galat;

/** Bentuk JSON aman untuk penyimpanan. */
export type NilaiJSON = number | string | boolean | null | { galat: KodeGalat };
export const keJSON = (v: Nilai): NilaiJSON => (v instanceof Galat ? { galat: v.kode } : v);
export const dariJSON = (v: NilaiJSON): Nilai => (v !== null && typeof v === 'object' ? new Galat(v.galat) : v);

export type TipeNilai = 'kosong' | 'teks' | 'angka' | 'logika' | 'galat';
export function tipeNilai(v: Nilai): TipeNilai {
  if (v === null) return 'kosong';
  if (v instanceof Galat) return 'galat';
  if (typeof v === 'number') return 'angka';
  if (typeof v === 'boolean') return 'logika';
  return 'teks';
}

/** Ubah teks ke angka seperti paksaan aritmetika Excel ("12" + 1). Tidak menebak format lokal. */
export function teksKeAngka(s: string): number | null {
  const t = s.trim();
  if (t === '') return null;
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(%?)$/.exec(t);
  if (m) return Number(m[1]) / (m[2] ? 100 : 1);
  const d = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  if (d) return serialDari(Number(d[1]), Number(d[2]), Number(d[3]));
  return null;
}
export function keAngka(v: Nilai): number | Galat {
  if (typeof v === 'number') return v;
  if (v === null) return 0;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v instanceof Galat) return v;
  const n = teksKeAngka(v);
  return n === null ? galat('#VALUE!', `Teks “${v.slice(0, 40)}” tidak bisa dihitung sebagai angka.`) : n;
}
export function keTeks(v: Nilai): string {
  if (v === null) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') return angkaKeTeks(v);
  return String(v);
}
export function angkaKeTeks(n: number): string {
  if (Number.isInteger(n) && Math.abs(n) < 1e15) return String(n);
  const s = String(Number(n.toPrecision(15)));
  return s.replace('e+', 'E+').replace('e-', 'E-');
}
export function keLogika(v: Nilai): boolean | Galat {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (v === null) return false;
  if (v instanceof Galat) return v;
  const u = v.trim().toUpperCase();
  if (u === 'TRUE') return true;
  if (u === 'FALSE') return false;
  return galat('#VALUE!', 'Teks tidak bisa dibaca sebagai TRUE atau FALSE.');
}

/** Urutan tipe Excel: angka < teks < logika. Teks dibandingkan tanpa beda huruf besar-kecil. */
const kolator = new Intl.Collator('id', { sensitivity: 'accent', numeric: false });
export function bandingkan(a: Nilai, b: Nilai): number {
  if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
  if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
  const r = (x: Nilai): number => (typeof x === 'number' ? 0 : typeof x === 'string' ? 1 : typeof x === 'boolean' ? 2 : 3);
  const ra = r(a), rb = r(b);
  if (ra !== rb) return ra - rb;
  if (typeof a === 'number' && typeof b === 'number') return a === b || Math.abs(a - b) <= Math.max(Math.abs(a), Math.abs(b)) * 1e-15 ? 0 : a - b;
  if (typeof a === 'string' && typeof b === 'string') return kolator.compare(a, b);
  return Number(a) - Number(b);
}

/** Tanggal sebagai nomor seri Excel (1900, mempertahankan serial 60 semu). */
export function serialDari(tahun: number, bulan: number, hari: number): number {
  const ms = Date.UTC(tahun, bulan - 1, hari) - Date.UTC(1899, 11, 30);
  const s = Math.round(ms / 86400000);
  return s < 61 ? s - 1 : s;
}
export function dariSerial(serial: number): { tahun: number; bulan: number; hari: number; jam: number; menit: number; detik: number; mingguan: number } {
  const h = Math.floor(serial);
  const totalDetik = Math.round((serial - h) * 86400);
  const d = new Date(Date.UTC(1899, 11, 30) + (h < 60 ? h + 1 : h) * 86400000);
  return { tahun: d.getUTCFullYear(), bulan: d.getUTCMonth() + 1, hari: d.getUTCDate(), jam: Math.floor(totalDetik / 3600) % 24, menit: Math.floor(totalDetik / 60) % 60, detik: totalDetik % 60, mingguan: ((h - 1) % 7 + 7) % 7 };
}
