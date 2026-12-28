/** Alamat sel. Indeks baris dan kolom berbasis 0 di dalam mesin. */
export interface Titik { b: number; k: number }
export interface Area { b1: number; k1: number; b2: number; k2: number }
export const MAKS_BARIS = 1048576;
export const MAKS_KOLOM = 16384;

export function hurufKolom(k: number): string {
  let s = '';
  for (let n = k + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}
export function indeksKolom(h: string): number {
  let n = 0;
  for (const c of h.toUpperCase()) n = n * 26 + c.charCodeAt(0) - 64;
  return n - 1;
}
export const alamat = (b: number, k: number): string => hurufKolom(k) + (b + 1);
export function uraiAlamat(a: string): Titik | null {
  const m = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/.exec(a.trim());
  if (!m) return null;
  const k = indeksKolom(m[1]!), b = Number(m[2]) - 1;
  return b < 0 || b >= MAKS_BARIS || k >= MAKS_KOLOM ? null : { b, k };
}
/** Terima `B2`, `B2:C5`, `A:A`, `2:3`. */
export function uraiArea(a: string): Area | null {
  const [x, y] = a.trim().split(':');
  if (x === undefined) return null;
  const p = uraiAlamat(x);
  if (y === undefined) return p ? { b1: p.b, k1: p.k, b2: p.b, k2: p.k } : null;
  const q = uraiAlamat(y);
  if (p && q) return rapikan({ b1: p.b, k1: p.k, b2: q.b, k2: q.k });
  if (/^\$?[A-Za-z]{1,3}$/.test(x) && /^\$?[A-Za-z]{1,3}$/.test(y)) return rapikan({ b1: 0, k1: indeksKolom(x.replace('$', '')), b2: MAKS_BARIS - 1, k2: indeksKolom(y.replace('$', '')) });
  if (/^\$?\d+$/.test(x) && /^\$?\d+$/.test(y)) return rapikan({ b1: Number(x.replace('$', '')) - 1, k1: 0, b2: Number(y.replace('$', '')) - 1, k2: MAKS_KOLOM - 1 });
  return null;
}
export const wajibArea = (a: string): Area => { const r = uraiArea(a); if (!r) throw new Error(`Alamat tidak sah: ${a}`); return r; };
export const wajibTitik = (a: string): Titik => { const r = uraiAlamat(a); if (!r) throw new Error(`Alamat tidak sah: ${a}`); return r; };
export const rapikan = (r: Area): Area => ({ b1: Math.min(r.b1, r.b2), k1: Math.min(r.k1, r.k2), b2: Math.max(r.b1, r.b2), k2: Math.max(r.k1, r.k2) });
export function namaArea(r: Area): string {
  if (r.b1 === 0 && r.b2 === MAKS_BARIS - 1) return `${hurufKolom(r.k1)}:${hurufKolom(r.k2)}`;
  if (r.k1 === 0 && r.k2 === MAKS_KOLOM - 1) return `${r.b1 + 1}:${r.b2 + 1}`;
  const a = alamat(r.b1, r.k1), z = alamat(r.b2, r.k2);
  return a === z ? a : `${a}:${z}`;
}
export const didalam = (r: Area, b: number, k: number): boolean => b >= r.b1 && b <= r.b2 && k >= r.k1 && k <= r.k2;
export const beririsan = (a: Area, z: Area): boolean => a.b1 <= z.b2 && z.b1 <= a.b2 && a.k1 <= z.k2 && z.k1 <= a.k2;
/** Pecah `Lembar!A1:B2` atau `'Data Mentah'!A1`. */
export function pecahLembar(a: string): { lembar: string | null; alamat: string } {
  const m = /^(?:'((?:[^']|'')+)'|([^'!]+))!(.+)$/.exec(a);
  return m ? { lembar: (m[1] ?? m[2]!).replace(/''/g, "'"), alamat: m[3]! } : { lembar: null, alamat: a };
}
export const kutipLembar = (n: string): string => (/^[A-Za-z_\u00C0-\u024F][\w.\u00C0-\u024F]*$/.test(n) && !uraiAlamat(n) ? n : `'${n.replace(/'/g, "''")}'`);
