/** Penyesuaian referensi saat baris/kolom disisip/dihapus dan saat lembar diganti nama. */
import { MAKS_BARIS, MAKS_KOLOM, namaArea, uraiArea, type Area } from './alamat';
import { pecahToken, petakanRef, tulisRef, type RefMentah } from './leksikal';

export interface UbahStruktur { sumbu: 'baris' | 'kolom'; jenis: 'sisip' | 'hapus'; di: number; banyak: number }
/** Kembalikan [awal, akhir] baru atau null bila seluruhnya terhapus. */
export function geserSumbu(a: number, z: number, u: UbahStruktur, maks: number): [number, number] | null {
  if (u.jenis === 'sisip') { const n = a >= u.di ? a + u.banyak : a, m = z >= u.di ? z + u.banyak : z; return n >= maks ? null : [n, Math.min(m, maks - 1)]; }
  const akhir = u.di + u.banyak - 1;
  if (a >= u.di && z <= akhir) return null;
  const n = a > akhir ? a - u.banyak : a >= u.di ? u.di : a;
  const m = z > akhir ? z - u.banyak : z >= u.di ? u.di - 1 : z;
  return [n, m];
}
export function geserArea(r: Area, u: UbahStruktur): Area | null {
  if (u.sumbu === 'baris') { if (r.b1 === 0 && r.b2 === MAKS_BARIS - 1) return r; const s = geserSumbu(r.b1, r.b2, u, MAKS_BARIS); return s && { ...r, b1: s[0], b2: s[1] }; }
  if (r.k1 === 0 && r.k2 === MAKS_KOLOM - 1) return r;
  const s = geserSumbu(r.k1, r.k2, u, MAKS_KOLOM); return s && { ...r, k1: s[0], k2: s[1] };
}
/** `lembarRumus` = lembar tempat rumus berada, `lembarUbah` = lembar yang strukturnya berubah. */
export function sesuaikanStruktur(rumus: string, lembarRumus: string, lembarUbah: string, u: UbahStruktur): string {
  return petakanRef(rumus, (r) => {
    if ((r.lembar ?? lembarRumus).toLowerCase() !== lembarUbah.toLowerCase()) return r;
    const [x, y] = u.sumbu === 'baris' ? [r.b1, r.b2] : [r.k1, r.k2];
    if (x === null || y === null) return r;
    const s = geserSumbu(Math.min(x, y), Math.max(x, y), u, u.sumbu === 'baris' ? MAKS_BARIS : MAKS_KOLOM);
    if (!s) return null;
    if (s[0] === Math.min(x, y) && s[1] === Math.max(x, y)) return r;
    const n: RefMentah = x <= y ? { ...r, ...(u.sumbu === 'baris' ? { b1: s[0], b2: s[1] } : { k1: s[0], k2: s[1] }) } : { ...r, ...(u.sumbu === 'baris' ? { b1: s[1], b2: s[0] } : { k1: s[1], k2: s[0] }) };
    return n;
  });
}
export function geserNamaArea(a: string, u: UbahStruktur): string | null { const r = uraiArea(a); if (!r) return a; const s = geserArea(r, u); return s && namaArea(s); }
export function gantiNamaLembar(rumus: string, lama: string, baru: string): string {
  return pecahToken(rumus).map((t) => (t.ref && t.ref.lembar !== null && t.ref.lembar.toLowerCase() === lama.toLowerCase() ? tulisRef({ ...t.ref, lembar: baru }) : t.teks)).join('');
}
