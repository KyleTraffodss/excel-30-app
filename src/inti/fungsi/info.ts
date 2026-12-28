/** Informasi tentang isi sel. */
import { apakahGalat, galat, keAngka, type KodeGalat, type Nilai } from '../nilai';
import { daftarkan, FungsiLambda, NA, Rujukan, type DefFungsi, type Hasil } from './daftar';

const NOMOR: Partial<Record<KodeGalat, number>> = { '#NULL!': 1, '#DIV/0!': 2, '#VALUE!': 3, '#REF!': 4, '#NAME?': 5, '#NUM!': 6, '#N/A': 7, '#SPILL!': 9, '#CALC!': 14 };
const genap = (sisa: number): DefFungsi => ({ min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { if (typeof v === 'boolean') return galat('#VALUE!'); const n = keAngka(v); return apakahGalat(n) ? n : Math.abs(Math.trunc(n)) % 2 === sisa; } });
const rumusDi = (h: Hasil): (string | null)[][] | null => { if (!(h instanceof Rujukan)) return null; const a = h.area, b2 = Math.min(a.b2, Math.max(a.b1, h.lembar.maksB)), k2 = Math.min(a.k2, Math.max(a.k1, h.lembar.maksK)); return Array.from({ length: b2 - a.b1 + 1 }, (_, i) => Array.from({ length: k2 - a.k1 + 1 }, (_, j) => h.lembar.sel.get((a.b1 + i) * 16384 + a.k1 + j)?.f ?? null)); };

daftarkan({
  ISEVEN: genap(0), ISODD: genap(1),
  ISERR: { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => apakahGalat(v) && v.kode !== '#N/A' },
  ISNONTEXT: { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => typeof v !== 'string' },
  ISREF: { min: 1, maks: 1, param: 'r', f: ([h]: [Hasil]) => h instanceof Rujukan },
  ISFORMULA: { min: 1, maks: 1, param: 'r', f: ([h]: [Hasil]) => rumusDi(h)?.map((b) => b.map((f) => f !== null)) ?? galat('#VALUE!', 'ISFORMULA butuh alamat sel.') },
  FORMULATEXT: { min: 1, maks: 1, param: 'r', f: ([h]: [Hasil]) => rumusDi(h)?.map((b) => b.map((f): Nilai => f ?? NA('Sel itu tidak berisi rumus.'))) ?? galat('#VALUE!', 'FORMULATEXT butuh alamat sel.') },
  TYPE: { min: 1, maks: 1, param: 'r', f: ([h]: [Hasil], c) => { if (h instanceof FungsiLambda) return 128; if (Array.isArray(h) ? h.length > 1 || h[0]!.length > 1 : h instanceof Rujukan && (h.area.b1 !== h.area.b2 || h.area.k1 !== h.area.k2)) return 64; const v = c.tunggal(h); return apakahGalat(v) ? 16 : typeof v === 'boolean' ? 4 : typeof v === 'string' ? 2 : 1; } },
  'ERROR.TYPE': { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => (apakahGalat(v) ? NOMOR[v.kode] : undefined) ?? NA('Sel itu tidak berisi galat.') },
  SHEET: { min: 0, maks: 1, param: 'r', f: ([h]: [Hasil | undefined], c) => { const l = h === undefined ? c.lembar : h instanceof Rujukan ? h.lembar : typeof h === 'string' ? c.mesin.cariLembar(h) : undefined; return l ? c.mesin.lembar.indexOf(l) + 1 : NA('Lembar tidak ditemukan.'); } },
  SHEETS: { min: 0, maks: 0, param: 's', f: (_, c) => c.mesin.lembar.length },
});
