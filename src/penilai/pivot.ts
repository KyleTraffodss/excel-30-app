/** Hitung hasil pivot langsung dari tembolok (data beku), terpisah dari kode yang menggambar pivot. */
import { pecahLembar, wajibArea } from '@/inti/alamat';
import type { LembarKerja } from '@/inti/mesin';
import type { NilaiPivot, Pivot } from '@/inti/model';
import { dariJSON, dariSerial, keJSON, keTeks, type Nilai, type NilaiJSON } from '@/inti/nilai';
import type { Sesi } from '@/inti/sesi';
import { jepit } from './alat';

const BLN = ['januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember'];
export interface Tembolok { kepala: string[]; data: NilaiJSON[][] }
export function bacaSumber(s: Sesi, p: Pivot, l: LembarKerja): Tembolok | null {
  const t = s.mesin.cariTabel(p.sumber); let di = l, a;
  if (t) { di = t.lembar; a = wajibArea(t.tabel.area); if (t.tabel.total) a = { ...a, b2: a.b2 - 1 }; } else { const x = pecahLembar(p.sumber); const y = x.lembar ? s.mesin.cariLembar(x.lembar) : l; if (!y) return null; di = y; try { a = jepit(wajibArea(x.alamat), y); } catch { return null; } }
  const baris = (b: number): NilaiJSON[] => { const o: NilaiJSON[] = []; for (let k = a.k1; k <= a.k2; k++) o.push(keJSON(di.nilai(b, k))); return o; };
  const data: NilaiJSON[][] = []; for (let b = a.b1 + 1; b <= a.b2; b++) data.push(baris(b));
  return { kepala: baris(a.b1).map((v) => keTeks(dariJSON(v))), data };
}
const kosong = (r: NilaiJSON[]): boolean => r.every((v) => v === null);
export function segar(s: Sesi, p: Pivot, l: LembarKerja): boolean {
  if (!p.tembolok) return false; const x = bacaSumber(s, p, l); if (!x) return false; const j = (t: Tembolok): string => JSON.stringify([t.kepala, t.data.filter((r) => !kosong(r))]);
  return j(x) === j(p.tembolok);
}
/** Semua sebutan wajar untuk satu nilai bidang, huruf kecil. */
function sebutan(v: Nilai, kelompok?: 'bulan' | 'kuartal' | 'tahun'): string[] {
  if (!kelompok || typeof v !== 'number') return [v === null ? '(kosong)' : keTeks(v).trim().toLowerCase()];
  const d = dariSerial(v), y = String(d.tahun), b = BLN[d.bulan - 1]!, s = b === 'agustus' ? 'agu' : b.slice(0, 3), n = String(d.bulan).padStart(2, '0'), q = Math.ceil(d.bulan / 3);
  if (kelompok === 'tahun') return [y];
  if (kelompok === 'bulan') return [`${y}-${n}`, b, s, `${b} ${y}`, `${s} ${y}`, `${s}-${y.slice(2)}`, `${n}/${y}`];
  return [`k${q}`, `q${q}`, `kuartal ${q}`, `k${q} ${y}`, `q${q} ${y}`, `${y}-k${q}`, `${y}-q${q}`, `kuartal ${q} ${y}`];
}
export function ringkas(jenis: string, v: Nilai[]): number | null {
  const n = v.filter((x): x is number => typeof x === 'number');
  switch (jenis) { case 'SUM': return n.reduce((a, b) => a + b, 0); case 'COUNT': return n.length; case 'COUNTA': return v.filter((x) => x !== null).length; case 'AVERAGE': return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null; case 'MIN': return n.length ? Math.min(...n) : 0; case 'MAX': return n.length ? Math.max(...n) : 0; default: return null; }
}
/** Label `A|B` = nilai bidang baris lalu kolom; bagian kosong = semua; 'Total' = keseluruhan. Bagian terakhir boleh nama nilai. */
export function hasilPivot(p: Pivot, label: string, saring = true): number | null {
  const t = p.tembolok; if (!t) return null; const ix = (n: string): number => t.kepala.findIndex((h) => h.trim().toLowerCase() === n.trim().toLowerCase());
  const bid = [...p.baris, ...p.kolom]; let bag = /^(grand )?total$/i.test(label.trim()) ? [] : label.split('|').map((x) => x.trim().toLowerCase());
  let nilai: NilaiPivot | undefined = p.nilai[0];
  const nl = bag.length ? p.nilai.find((n) => [n.label ?? '', n.kolom].some((x) => x.toLowerCase() === bag.at(-1))) : undefined; if (nl && (bag.length > bid.length || !cocokBidang(bag.at(-1)!))) { nilai = nl; bag = bag.slice(0, -1); if (bag.length === 1 && /^(grand )?total$/.test(bag[0]!)) bag = []; }
  function cocokBidang(x: string): boolean { return bid.some((n) => t!.data.some((r) => sebutan(dariJSON(r[ix(n)] ?? null), p.kelompok?.[n]).includes(x))); }
  if (!nilai || bag.length > bid.length) return null; const kn = ix(nilai.kolom); if (kn < 0) return null;
  let pos = bag.map((_, i) => i); const ada = (i: number, x: string): boolean => t.data.some((r) => sebutan(dariJSON(r[ix(bid[i]!)] ?? null), p.kelompok?.[bid[i]!]).includes(x));
  if (bag.length === 1 && bag[0] && !ada(0, bag[0])) { const j = bid.findIndex((_, i) => ada(i, bag[0]!)); if (j < 0) return null; pos = [j]; }
  const lolos = t.data.filter((r) => !kosong(r)).filter((r) => bag.every((x, i) => x === '' || sebutan(dariJSON(r[ix(bid[pos[i]!]!)] ?? null), p.kelompok?.[bid[pos[i]!]!]).includes(x)) && (!saring || Object.entries(p.saring).every(([n, d]) => { const s = sebutan(dariJSON(r[ix(n)] ?? null), p.kelompok?.[n]); return d.some((x) => s.includes(x.trim().toLowerCase())); })));
  if (!lolos.length && bag.length) return null; return ringkas(nilai.ringkas, lolos.map((r) => dariJSON(r[kn] ?? null)));
}
export function semuaPivot(s: Sesi): { p: Pivot; l: LembarKerja }[] { return s.mesin.lembar.flatMap((l) => l.meta.pivot.map((p) => ({ p, l }))); }
