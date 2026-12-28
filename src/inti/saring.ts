import { indeksKolom, wajibArea } from './alamat';
import type { LembarKerja } from './mesin';
import type { SyaratFilter } from './model';
import { bandingkan, dariJSON, keTeks, type Nilai } from './nilai';

export function lolosSyarat(v: Nilai, s: SyaratFilter): boolean {
  switch (s.jenis) {
    case 'daftar': return s.nilai.some((x) => x.toLowerCase() === keTeks(v).toLowerCase());
    case 'memuat': return keTeks(v).toLowerCase().includes(s.teks.toLowerCase());
    case 'antara': return typeof v === 'number' && v >= Math.min(s.a, s.b) && v <= Math.max(s.a, s.b);
    case 'banding': { const a = dariJSON(s.a); if (v === null || (typeof v !== typeof a && s.op !== '<>')) return false; const c = bandingkan(v, a); return s.op === '=' ? c === 0 : s.op === '<>' ? c !== 0 : s.op === '<' ? c < 0 : s.op === '>' ? c > 0 : s.op === '<=' ? c <= 0 : c >= 0; }
  }
}
/** Baris (indeks 0) yang disembunyikan filter; judul tidak pernah disembunyikan. */
export function hitungBarisSembunyi(l: LembarKerja): number[] {
  const f = l.meta.filter; if (!f) return [];
  const r = wajibArea(f.area), s = Object.entries(f.syarat); if (!s.length) return [];
  const o: number[] = []; const b2 = Math.min(r.b2, l.maksB);
  for (let b = r.b1 + 1; b <= b2; b++) if (!s.every(([h, x]) => lolosSyarat(l.nilai(b, indeksKolom(h)), x))) o.push(b);
  return o;
}
