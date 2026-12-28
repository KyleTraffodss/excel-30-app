/** Apakah sebuah sel sedang tersorot format bersyarat. */
import { didalam, wajibArea } from '@/inti/alamat';
import { geserRumus } from '@/inti/leksikal';
import type { LembarKerja } from '@/inti/mesin';
import type { FormatBersyarat } from '@/inti/model';
import { bandingkan, keLogika, keTeks, teksKeAngka, tipeNilai, type Nilai } from '@/inti/nilai';
import type { Sesi } from '@/inti/sesi';
import { jepit, titik } from './alat';

function batas(s: Sesi, l: LembarKerja, x: string | undefined, b: number, k: number, r: { b1: number; k1: number }): Nilai {
  if (x === undefined) return null;
  if (x.startsWith('=')) { const h = s.mesin.hitungLepas(geserRumus(x, b - r.b1, k - r.k1), l, b, k); return (Array.isArray(h) ? h[0]![0]! : h) as Nilai; }
  return teksKeAngka(x) ?? x;
}
export function kenaAturan(s: Sesi, l: LembarKerja, c: FormatBersyarat, b: number, k: number): boolean {
  const r = wajibArea(c.di); if (!didalam(r, b, k)) return false; const v = l.nilai(b, k), a = c.aturan;
  switch (a.jenis) {
    case 'rumus': { try { const h = s.mesin.hitungLepas(geserRumus(a.rumus, b - r.b1, k - r.k1), l, b, k); return keLogika((Array.isArray(h) ? h[0]![0]! : h) as Nilai) === true; } catch { return false; } }
    case 'nilai': {
      const x = batas(s, l, a.a, b, k, r), z = batas(s, l, a.b, b, k, r); if (v === null && a.op !== '=' && a.op !== '<>') return false;
      const cocok = tipeNilai(v) === tipeNilai(x); if (!cocok) return a.op === '<>' ? v !== null : false; const c1 = bandingkan(v, x);
      switch (a.op) { case '=': return c1 === 0; case '<>': return c1 !== 0; case '>': return c1 > 0; case '<': return c1 < 0; case '>=': return c1 >= 0; case '<=': return c1 <= 0; case 'antara': case 'bukanAntara': { const lo = bandingkan(x, z) <= 0 ? x : z, hi = lo === x ? z : x; const d = bandingkan(v, lo) >= 0 && bandingkan(v, hi) <= 0; return a.op === 'antara' ? d : !d; } }
      return false;
    }
    case 'teksMemuat': return v !== null && keTeks(v).toLowerCase().includes(a.teks.toLowerCase());
    case 'duplikat': { if (v === null || v === '') return false; let n = 0; for (const p of titik(jepit(r, l))) { const w = l.nilai(p.b, p.k); if (w !== null && tipeNilai(w) === tipeNilai(v) && bandingkan(w, v) === 0) n++; } return n > 1; }
    default: return false; // skala warna dan batang data bukan sorotan ya/tidak
  }
}
export const tersorot = (s: Sesi, l: LembarKerja, b: number, k: number): boolean => l.meta.cf.some((c) => kenaAturan(s, l, c, b, k));
