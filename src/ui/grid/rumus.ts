/** Logika murni untuk mengetik rumus: menunjuk sel, warna, saran fungsi, argumen aktif, siklus $. */
import { MAKS_BARIS, MAKS_KOLOM, type Area } from '@/inti/alamat';
import { FUNGSI } from '@/inti/fungsi/daftar';
import { pecahToken, tulisRef, type RefMentah, type Regional, type Token } from '@/inti/leksikal';
import { SINTAKS } from './sintaks';

export const apakahRumus = (t: string): boolean => t.startsWith('=');
const tokenSebelum = (tk: Token[], kursor: number): Token | undefined => tk.findLast((t) => t.jenis !== 'spasi' && t.akhir <= kursor);

/** Bila sel boleh ditunjuk pada posisi kursor, kembalikan potongan teks yang akan diganti; null bila tidak. */
export function tempatTunjuk(teks: string, kursor: number, r: Regional): { dari: number; sampai: number } | null {
  if (!apakahRumus(teks)) return null;
  const tk = pecahToken(teks, r);
  const didalam = tk.find((t) => t.awal < kursor && kursor < t.akhir && t.jenis !== 'spasi');
  if (didalam) return didalam.jenis === 'ref' ? { dari: didalam.awal, sampai: didalam.akhir } : null;
  const t = tokenSebelum(tk, kursor);
  if (!t) return null;
  if (t.jenis === 'ref' && t.akhir === kursor) return { dari: t.awal, sampai: t.akhir };
  if ((t.jenis === 'op' && t.teks !== '%' && t.teks !== '#') || t.jenis === 'buka' || t.jenis === 'pemisah' || t.jenis === 'lbuka') {
    const n = tk.find((x) => x.awal >= kursor && x.jenis !== 'spasi');
    if (n && n.awal === kursor && n.jenis === 'ref') return { dari: n.awal, sampai: n.akhir };
    return { dari: kursor, sampai: kursor };
  }
  return null;
}

export function areaRef(r: RefMentah): Area {
  const b1 = r.b1 ?? 0, b2 = r.b2 ?? MAKS_BARIS - 1, k1 = r.k1 ?? 0, k2 = r.k2 ?? MAKS_KOLOM - 1;
  return { b1: Math.min(b1, b2), b2: Math.max(b1, b2), k1: Math.min(k1, k2), k2: Math.max(k1, k2) };
}
export interface Potongan { teks: string; kelas: string; /** nomor warna 1–6 bila rujukan */ warna?: number }
export interface RujukanWarna { lembar: string | null; area: Area; warna: number; awal: number; akhir: number }
/** Pewarnaan sintaks dan daftar rujukan memakai satu sumber sehingga warna teks dan lembar selalu sama. */
export function warnai(teks: string, r: Regional): { potongan: Potongan[]; rujukan: RujukanWarna[] } {
  if (!apakahRumus(teks)) return { potongan: [{ teks, kelas: '' }], rujukan: [] };
  const nomor = new Map<string, number>(); const rujukan: RujukanWarna[] = [];
  const potongan = pecahToken(teks, r).map((t): Potongan => {
    if (t.ref) {
      const area = areaRef(t.ref), n = `${(t.ref.lembar ?? '').toLowerCase()}|${area.b1},${area.k1},${area.b2},${area.k2}`;
      let w = nomor.get(n); if (w === undefined) nomor.set(n, (w = (nomor.size % 6) + 1));
      rujukan.push({ lembar: t.ref.lembar, area, warna: w, awal: t.awal, akhir: t.akhir });
      return { teks: t.teks, kelas: `t-ref r${w}`, warna: w };
    }
    return { teks: t.teks, kelas: t.jenis === 'spasi' ? '' : `t-${t.jenis}` };
  });
  return { potongan, rujukan };
}

/** Fungsi yang sedang diisi pada kursor beserta nomor argumennya (0-basis). */
export function fungsiAktif(teks: string, kursor: number, r: Regional): { nama: string; arg: number } | null {
  if (!apakahRumus(teks)) return null;
  const tumpuk: { nama: string | null; arg: number }[] = []; let terakhir: Token | null = null, larik = 0;
  for (const t of pecahToken(teks, r)) {
    if (t.akhir > kursor) break;
    if (t.jenis === 'spasi') continue;
    if (t.jenis === 'buka') tumpuk.push({ nama: terakhir?.jenis === 'fungsi' ? terakhir.teks.toUpperCase() : null, arg: 0 });
    else if (t.jenis === 'tutup') tumpuk.pop();
    else if (t.jenis === 'lbuka') larik++; else if (t.jenis === 'ltutup') larik--;
    else if (t.jenis === 'pemisah' && !larik) { const a = tumpuk.at(-1); if (a) a.arg++; }
    terakhir = t;
  }
  const f = tumpuk.findLast((x) => x.nama !== null);
  return f ? { nama: f.nama!, arg: f.arg } : null;
}

export interface Saran { teks: string; sisip: string; guna: string }
const UTAMA = ['SUM', 'AVERAGE', 'COUNT', 'COUNTA', 'MIN', 'MAX', 'IF', 'IFERROR', 'SUMIF', 'SUMIFS', 'COUNTIF', 'COUNTIFS', 'AVERAGEIF', 'VLOOKUP', 'XLOOKUP', 'INDEX', 'MATCH', 'AND', 'OR', 'ROUND', 'LEFT', 'RIGHT', 'MID', 'TRIM', 'TODAY', 'DATE', 'UNIQUE', 'FILTER', 'SORT'];
export function cariSaran(teks: string, kursor: number, r: Regional, nama: { teks: string; guna: string }[] = []): { dari: number; sampai: number; daftar: Saran[] } | null {
  if (!apakahRumus(teks)) return null;
  const t = pecahToken(teks, r).find((x) => x.awal < kursor && x.akhir === kursor && x.jenis === 'nama'); if (!t) return null;
  const u = t.teks.toUpperCase();
  if (nama.some((n) => n.teks.toUpperCase() === u)) return null;
  const f = [...FUNGSI.keys()].filter((n) => n.startsWith(u)).sort((a, b) => { const x = UTAMA.indexOf(a), y = UTAMA.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y) || a.localeCompare(b); });
  const daftar = [...f.map((n) => ({ teks: n, sisip: `${n}(`, guna: SINTAKS[n]?.guna ?? '' })), ...nama.filter((n) => n.teks.toUpperCase().startsWith(u)).map((n) => ({ teks: n.teks, sisip: n.teks, guna: n.guna }))].slice(0, 7);
  return daftar.length ? { dari: t.awal, sampai: t.akhir, daftar } : null;
}

/** F4: A1 → $A$1 → A$1 → $A1 → A1. Kembalikan null bila kursor tidak menyentuh rujukan. */
export function siklusDolar(teks: string, kursor: number, r: Regional): { teks: string; awal: number; akhir: number } | null {
  if (!apakahRumus(teks)) return null;
  const t = pecahToken(teks, r).find((x) => x.ref && x.awal <= kursor && kursor <= x.akhir); if (!t?.ref) return null;
  const f = t.ref; let k: boolean, b: boolean;
  if (f.b1 === null) { k = !f.absK1; b = false; } else if (f.k1 === null) { b = !f.absB1; k = false; }
  else [k, b] = !f.absK1 && !f.absB1 ? [true, true] : f.absK1 && f.absB1 ? [false, true] : f.absB1 ? [true, false] : [false, false];
  const s = tulisRef({ ...f, absK1: k, absK2: k, absB1: b, absB2: b });
  return { teks: teks.slice(0, t.awal) + s + teks.slice(t.akhir), awal: t.awal, akhir: t.awal + s.length };
}

/** Tutup kurung yang tertinggal di ujung, seperti Excel saat Enter ditekan. */
export function lengkapiKurung(teks: string, r: Regional): string {
  let n = 0; const tk = pecahToken(teks, r); if (tk.some((t) => t.jenis === 'asing')) return teks;
  for (const t of tk) { if (t.jenis === 'buka') n++; else if (t.jenis === 'tutup') n--; if (n < 0) return teks; }
  return teks + ')'.repeat(n);
}
