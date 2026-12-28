import { didalam, wajibArea } from './alamat';
import { geserRumus } from './leksikal';
import type { HasilMasukan } from './masukan';
import type { LembarKerja, Mesin } from './mesin';
import type { Validasi } from './model';
import { keTeks, teksKeAngka, tipeNilai, type Nilai } from './nilai';

export function pilihanDaftar(m: Mesin, l: LembarKerja, v: Validasi): string[] {
  if (!v.a.startsWith('=')) return v.a.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  const h = m.hitungLepas(v.a, l); return (Array.isArray(h) ? h.flat() : [h as Nilai]).filter((x) => x !== null).map((x) => keTeks(x as Nilai));
}
export const validasiDi = (l: LembarKerja, b: number, k: number): Validasi | undefined => l.meta.validasi.findLast((v) => didalam(wajibArea(v.di), b, k));
export function nilaiLolosValidasi(m: Mesin, l: LembarKerja, b: number, k: number, v: Validasi, x: Nilai): boolean {
  if (x === null || x === '') return v.bolehKosong ?? true;
  const r = wajibArea(v.di); const batas = (s: string | undefined): number => { if (s === undefined) return NaN; if (s.startsWith('=')) { const h = m.hitungLepas(geserRumus(s, b - r.b1, k - r.k1), l, b, k); const t = Array.isArray(h) ? h[0]![0]! : (h as Nilai); return typeof t === 'number' ? t : NaN; } return teksKeAngka(s) ?? NaN; };
  if (v.jenis === 'daftar') return pilihanDaftar(m, l, v).some((s) => s === keTeks(x));
  if (v.jenis === 'rumus') { const h = m.hitungLepas(geserRumus(v.a, b - r.b1, k - r.k1), l, b, k); return (Array.isArray(h) ? h[0]![0] : h) === true; }
  const n = v.jenis === 'panjang' ? keTeks(x).length : x; if (typeof n !== 'number' || (v.jenis === 'bulat' && !Number.isInteger(n))) return false;
  const a = batas(v.a), z = batas(v.b);
  switch (v.op ?? 'antara') { case 'antara': return n >= Math.min(a, z) && n <= Math.max(a, z); case 'bukanAntara': return n < Math.min(a, z) || n > Math.max(a, z); case '=': return n === a; case '<>': return n !== a; case '>': return n > a; case '<': return n < a; case '>=': return n >= a; case '<=': return n <= a; }
}
/** Pesan penolakan, atau null bila boleh. Hanya ketikan langsung yang dicegat (tempel bisa menembus, seperti Excel). */
export function periksaValidasi(m: Mesin, l: LembarKerja, b: number, k: number, h: HasilMasukan): string | null {
  const v = validasiDi(l, b, k); if (!v || h.f !== undefined || (v.gayaGalat ?? 'tolak') !== 'tolak') return null;
  if (nilaiLolosValidasi(m, l, b, k, v, h.v ?? null)) return null;
  return v.pesanGalat ?? `Isian ini tidak sesuai aturan sel (${tipeNilai(h.v ?? null)}).`;
}
