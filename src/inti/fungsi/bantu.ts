/** Pembantu bersama semua berkas fungsi. Tidak mendaftarkan apa pun. */
import { apakahGalat, bandingkan, dariSerial, galat, keAngka, keLogika, keTeks, serialDari, teksKeAngka, type Galat, type Larik, type Nilai } from '../nilai';
import { MAKS_BARIS, MAKS_KOLOM } from '../alamat';
import type { Simpul } from '../pengurai';
import { kumpulAngka, NA, Rujukan, type DefFungsi, type Hasil, type Konteks } from './daftar';
import { kriteria, pola, samaPersis } from './kriteria';

export const N = 255;
/** Bantu fungsi skalar numerik: semua argumen dipaksa ke angka. */
export const angkaF = (min: number, maks: number, f: (...n: number[]) => Nilai): DefFungsi => ({ min, maks, param: 's', f: (a: Nilai[]) => { const n: number[] = []; for (const x of a) { const y = keAngka(x); if (apakahGalat(y)) return y; n.push(y); } const r = f(...n); return typeof r === 'number' && !Number.isFinite(r) ? galat('#NUM!') : r; } });
export const gabungan = (f: (n: number[]) => Nilai): DefFungsi => ({ min: 1, maks: N, param: 'r', f: (a: Hasil[], c) => { const n = kumpulAngka(a, c); return apakahGalat(n) ? n : f(n); } });
export const bulatkan = (x: number, d: number): number => { d = Math.trunc(d); const p = 10 ** Math.abs(d); const y = d >= 0 ? Math.abs(x) * p : Math.abs(x) / p; const r = Math.round(Number(y.toPrecision(15))); return Math.sign(x) * (d >= 0 ? r / p : r * p) || 0; };
export const arahkan = (x: number, d: number, naik: boolean): number => { d = Math.trunc(d); const p = 10 ** Math.abs(d); const y = Number((d >= 0 ? Math.abs(x) * p : Math.abs(x) / p).toPrecision(15)); const r = naik ? Math.ceil(y) : Math.floor(y); return Math.sign(x) * (d >= 0 ? r / p : r * p) || 0; };
export const jumlah = (n: number[]): number => { let s = 0, k = 0; for (const x of n) { const t = s + x; k += Math.abs(s) >= Math.abs(x) ? s - t + x : x - t + s; s = t; } return s + k; };

export function logikaGabung(nama: 'AND' | 'OR' | 'XOR'): DefFungsi {
  return { min: 1, maks: N, param: 'r', f: (arg: Hasil[], c) => {
    let ada = false, benar = 0, salah = 0;
    for (const a of arg) { const rent = a instanceof Rujukan || Array.isArray(a); for (const brs of c.larik(a)) for (const v of brs) { if (rent && (v === null || typeof v === 'string')) continue; const l = keLogika(v); if (apakahGalat(l)) return l; ada = true; if (l) benar++; else salah++; } }
    if (!ada) return galat('#VALUE!', `${nama} belum menerima syarat yang bisa dinilai.`);
    return nama === 'AND' ? salah === 0 : nama === 'OR' ? benar > 0 : benar % 2 === 1;
  } };
}
/** Indeks baris-mayor yang memenuhi semua pasangan (rentang, kriteria). */
export function cocokSemua(pasang: [Larik, Nilai][]): ((b: number, k: number) => boolean) | Galat {
  const p0 = pasang[0]![0]; const uji = pasang.map(([l, k]) => ({ l, f: kriteria(k) }));
  if (pasang.some(([l]) => l.length !== p0.length || l[0]!.length !== p0[0]!.length)) return galat('#VALUE!', 'Semua rentang syarat harus sama panjang.');
  return (b, k) => uji.every(({ l, f }) => f(l[b]![k]!));
}
export function agregatIfs(olah: (n: number[]) => Nilai): DefFungsi {
  return { min: 3, maks: N, param: 'ras', ulang: 2, f: (arg: unknown[], c) => {
    if (arg.length % 2 === 0) return galat('#VALUE!', 'Setiap rentang syarat perlu pasangan kriterianya.');
    const nilai = c.larik(arg[0] as Hasil); const pasang: [Larik, Nilai][] = [];
    for (let i = 1; i < arg.length; i += 2) pasang.push([arg[i] as Larik, arg[i + 1] as Nilai]);
    if (pasang[0]![0].length !== nilai.length || pasang[0]![0][0]!.length !== nilai[0]!.length) return galat('#VALUE!', 'Rentang jumlah dan rentang syarat harus sama panjang.');
    const u = cocokSemua(pasang); if (apakahGalat(u)) return u;
    const n: number[] = [];
    for (let b = 0; b < nilai.length; b++) for (let k = 0; k < nilai[0]!.length; k++) if (u(b, k)) { const v = nilai[b]![k]!; if (apakahGalat(v)) return v; if (typeof v === 'number') n.push(v); }
    return olah(n);
  } };
}
export function agregatIf(olah: (n: number[]) => Nilai): DefFungsi {
  return { min: 2, maks: 3, param: 'rsr', f: ([r, k, j]: [Hasil, Nilai, Hasil | undefined], c) => {
    const l = c.larik(r); let t: Larik = l;
    if (j instanceof Rujukan) { const a = j.area; t = c.larik(new Rujukan(j.lembar, { b1: a.b1, k1: a.k1, b2: Math.min(a.b1 + l.length - 1, MAKS_BARIS - 1), k2: Math.min(a.k1 + l[0]!.length - 1, MAKS_KOLOM - 1) })); } else if (j !== undefined) t = c.larik(j);
    const f = kriteria(k); const n: number[] = [];
    for (let b = 0; b < l.length; b++) for (let q = 0; q < l[0]!.length; q++) if (f(l[b]![q]!)) { const v = t[b]?.[q] ?? null; if (apakahGalat(v)) return v; if (typeof v === 'number') n.push(v); }
    return olah(n);
  } };
}
export const rata = (n: number[]): Nilai => (n.length ? jumlah(n) / n.length : galat('#DIV/0!', 'Tidak ada angka yang bisa dirata-ratakan.'));

/** Cari posisi. mode 0 persis, -1 persis/lebih kecil, 1 persis/lebih besar, 2 wildcard. */
export function posisi(cari: Nilai, d: Nilai[], mode: number, arah: number): number {
  if (mode === 2 && typeof cari === 'string') { const p = pola(cari); const f = (v: Nilai): boolean => typeof v === 'string' && p.test(v); return arah < 0 ? d.findLastIndex(f) : d.findIndex(f); }
  let i = arah < 0 ? d.findLastIndex((v) => samaPersis(v, cari)) : d.findIndex((v) => samaPersis(v, cari));
  if (i >= 0 || mode === 0 || mode === 2) return i;
  let baik: Nilai = null;
  d.forEach((v, j) => { if (v === null || typeof v !== typeof cari) return; const s = bandingkan(v, cari); if ((mode < 0 ? s < 0 : s > 0) && (i < 0 || (mode < 0 ? bandingkan(v, baik) > 0 : bandingkan(v, baik) < 0))) { i = j; baik = v; } });
  return i;
}
/** Pencarian kira-kira MATCH tipe 1/-1 (pencarian biner seperti Excel). */
export function posisiKira(cari: Nilai, d: Nilai[], tipe: number): number {
  let hasil = -1, lo = 0, hi = d.length - 1;
  while (lo <= hi) { let m = (lo + hi) >> 1; const awal = m; while (m >= lo && (d[m] === null || typeof d[m] !== typeof cari)) m--; if (m < lo) { lo = awal + 1; continue; } const s = bandingkan(d[m]!, cari); if (tipe > 0 ? s <= 0 : s >= 0) { hasil = m; lo = awal + 1; } else hi = m - 1; }
  return hasil;
}
export const vlook = (datar: boolean): DefFungsi => ({ min: 3, maks: 4, param: 'sass', f: ([x, t0, n, r]: [Nilai, Larik, Nilai, Nilai | undefined]) => {
  const t = datar ? transpos(t0) : t0; const i = keAngka(n); if (apakahGalat(i)) return i;
  if (i < 1) return galat('#VALUE!', 'Nomor kolom/baris hasil dimulai dari 1.');
  if (Math.trunc(i) > t[0]!.length) return galat('#REF!', `Nomor ${Math.trunc(i)} melebihi ukuran tabel (${t[0]!.length}).`);
  const kira = r === undefined ? true : keLogika(r); if (apakahGalat(kira)) return kira;
  const d = t.map((b) => b[0]!); if (x === null) x = 0;
  const p = kira ? posisiKira(x, d, 1) : typeof x === 'string' && /[*?~]/.test(x) ? posisi(x, d, 2, 1) : posisi(x, d, 0, 1);
  return p < 0 ? NA(`“${keTeks(x)}” tidak ditemukan.`) : t[p]![Math.trunc(i) - 1] ?? 0;
} });
export const transpos = (l: Larik): Larik => l[0]!.map((_, k) => l.map((b) => b[k]!));
export const datar = (l: Larik): Nilai[] => l.flat();
export const kunciUnik = (b: Nilai[]): string => b.map((v) => (v === null ? 'k' : typeof v === 'string' ? 't' + v.toLowerCase() : apakahGalat(v) ? 'g' + v.kode : typeof v === 'number' ? 'n' + v : 'l' + v)).join('\u0001');
export const bandingUrut = (a: Nilai, b: Nilai, arah: number): number => { if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1; if (apakahGalat(a) || apakahGalat(b)) return apakahGalat(a) && apakahGalat(b) ? 0 : apakahGalat(a) ? 1 : -1; return bandingkan(a, b) * arah; };
export const opsi = (v: Nilai | undefined, bawaan: number): number | Galat => (v === undefined || v === null ? bawaan : keAngka(v));
export const tgl = (v: Nilai): number | Galat => { if (typeof v === 'string') { const n = teksKeAngka(v); return n === null ? galat('#VALUE!', `“${v}” masih berupa teks, bukan tanggal.`) : n; } const n = keAngka(v); return !apakahGalat(n) && n < 0 ? galat('#NUM!', 'Tanggal tidak boleh negatif.') : n; };
export const tanggalF = (f: (d: ReturnType<typeof dariSerial>, s: number) => Nilai): DefFungsi => ({ min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const n = tgl(v); return apakahGalat(n) ? n : f(dariSerial(n), n); } });
export const akhirBulan = (t: number, b: number): number => new Date(Date.UTC(t, b, 0)).getUTCDate();
export function libur(l: Hasil | undefined, c: Konteks): Set<number> | Galat { const s = new Set<number>(); if (l === undefined) return s; for (const v of datar(c.larik(l))) { if (v === null) continue; const n = tgl(v); if (apakahGalat(n)) return n; s.add(Math.floor(n)); } return s; }
export const akhirPekan = (s: number): boolean => { const w = ((s - 1) % 7 + 7) % 7; return w === 0 || w === 6; };
export const kosongan = (s: Simpul | null | undefined): boolean => s === null || s === undefined;

