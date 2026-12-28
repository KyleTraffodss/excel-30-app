/** Format bersyarat untuk tampilan. Aturan ya/tidak memakai penilaian yang sama dengan pemeriksa tugas. */
import { didalam, wajibArea } from '@/inti/alamat';
import type { LembarKerja } from '@/inti/mesin';
import type { Sesi } from '@/inti/sesi';
import { kenaAturan } from '@/penilai/sorot';

export interface SorotanSel { warna?: string; latar?: string; tebal?: boolean; /** panjang batang data 0–1 */ batang?: number }
const campur = (a: string, z: string, t: number): string => { const h = (s: string, i: number): number => parseInt(s.replace('#', '').slice(i, i + 2), 16) || 0; return `#${[0, 2, 4].map((i) => Math.round(h(a, i) + (h(z, i) - h(a, i)) * t).toString(16).padStart(2, '0')).join('')}`; };
export function sorotanSel(s: Sesi, l: LembarKerja): (b: number, k: number) => SorotanSel | undefined {
  const aturan = l.meta.cf.map((c) => {
    const r = wajibArea(c.di); let min = Infinity, maks = -Infinity;
    if (c.aturan.jenis === 'skala' || c.aturan.jenis === 'batang') for (let b = r.b1; b <= Math.min(r.b2, l.maksB); b++) for (let k = r.k1; k <= Math.min(r.k2, l.maksK); k++) { const v = l.nilai(b, k); if (typeof v === 'number') { min = Math.min(min, v); maks = Math.max(maks, v); } }
    return { c, r, min, maks };
  });
  return (b, k) => {
    let o: SorotanSel | undefined;
    for (const { c, r, min, maks } of aturan) {
      if (!didalam(r, b, k)) continue; const a = c.aturan, v = l.nilai(b, k);
      if (a.jenis === 'skala') { if (typeof v === 'number') o = { latar: campur(a.dari, a.ke, maks > min ? (v - min) / (maks - min) : 0.5), ...o }; }
      else if (a.jenis === 'batang') { if (typeof v === 'number') o = { batang: maks > 0 ? Math.max(0, v / maks) : 0, ...o }; }
      else if (kenaAturan(s, l, c, b, k)) o = { ...c.gaya, ...o };
    }
    return o;
  };
}
