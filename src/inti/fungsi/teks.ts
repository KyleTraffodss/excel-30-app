/** Fungsi teks lanjutan. Teks memakai unit UTF-16 seperti Excel. */
import { apakahGalat, galat, keAngka, keLogika, keTeks, type Galat, type Larik, type Nilai } from '../nilai';
import { formatAngka } from '../format';
import type { Simpul } from '../pengurai';
import { bulatkan, kosongan, opsi } from './bantu';
import { daftarkan, NA, type DefFungsi } from './daftar';

const MAKS_TEKS = 32767;
const VAL = (s = ''): Galat => galat('#VALUE!', s);
type Ops = Nilai | undefined;
/** Pola SEARCH (* ? ~) tanpa jangkar. */
function polaBebas(s: string): RegExp {
  let o = ''; for (let i = 0; i < s.length; i++) { const c = s[i]!; if (c === '~' && i + 1 < s.length && '*?~'.includes(s[i + 1]!)) o += '\\' + s[++i]!; else if (c === '*') { if (!o.endsWith('[^]*?')) o += '[^]*?'; } else if (c === '?') o += '[^]'; else o += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  return new RegExp(o, 'ig');
}
const cariTeks = (wildcard: boolean): DefFungsi => ({ min: 2, maks: 3, param: 's', f: ([a, b, m]: [Nilai, Nilai, Ops]) => {
  const x = keTeks(a), t = keTeks(b), n = opsi(m, 1); if (apakahGalat(n)) return n; const i = Math.trunc(n) - 1;
  if (i < 0 || i > t.length) return VAL('Posisi mulai di luar panjang teks.');
  if (x === '') return i + 1; let p: number;
  if (wildcard) { const r = polaBebas(x); r.lastIndex = i; p = r.exec(t)?.index ?? -1; } else p = t.indexOf(x, i);
  return p < 0 ? VAL(`“${x}” tidak ditemukan di dalam teks.`) : p + 1;
} });
/** Peta Windows-1252 untuk CHAR/CODE 128–159. */
const W1252 = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
const pemisah = (l: Larik): string[] => l.flat().map(keTeks);
const lipat = (s: string, abai: boolean): string => (abai ? s.toLowerCase() : s);
/** Semua kemunculan pembatas, dari kiri, tanpa tumpang tindih; pembatas terpanjang didahulukan. */
function temukan(t: string, d: string[], abai: boolean): { i: number; n: number }[] {
  const x = lipat(t, abai), p = d.map((s) => lipat(s, abai)).filter(Boolean).sort((a, b) => b.length - a.length); const o: { i: number; n: number }[] = [];
  if (!p.length) return o;
  for (let i = 0; i < x.length;) { const c = p.find((s) => x.startsWith(s, i)); if (c) { o.push({ i, n: c.length }); i += c.length; } else i++; }
  return o;
}
const belah = (t: string, d: string[], abai: boolean): string[] => { const o: string[] = []; let a = 0; for (const { i, n } of temukan(t, d, abai)) { o.push(t.slice(a, i)); a = i + n; } o.push(t.slice(a)); return o; };
const sisi = (sebelum: boolean): DefFungsi => ({ min: 2, maks: 6, param: 'sasssl', f: ([v, d, ke, mode, akhir, lain]: [Nilai, Larik, Ops, Ops, Ops, Simpul | null | undefined], c) => {
  const t = keTeks(v), n = opsi(ke, 1), m = opsi(mode, 0), e = opsi(akhir, 0); for (const x of [n, m, e]) if (apakahGalat(x)) return x;
  const no = Math.trunc(n as number); if (no === 0 || Math.abs(no) > Math.max(1, t.length)) return VAL('Kemunculan ke-0 atau melebihi panjang teks.');
  const p = pemisah(d); if (p.includes('')) return sebelum === no > 0 ? '' : t;
  const k = temukan(t, p, m === 1); if (e) { if (no > 0) k.push({ i: t.length, n: 0 }); else k.unshift({ i: 0, n: 0 }); }
  const x = no > 0 ? k[no - 1] : k.at(no); if (!x) return kosongan(lain) ? NA('Pembatas tidak ditemukan.') : c.hitung(lain!);
  return sebelum ? t.slice(0, x.i) : t.slice(x.i + x.n);
} });
const kutip = (v: Nilai, ketat: boolean): string => (ketat && typeof v === 'string' ? `"${v.replace(/"/g, '""')}"` : apakahGalat(v) ? v.kode : keTeks(v));

daftarkan({
  FIND: cariTeks(false), SEARCH: cariTeks(true),
  REPLACE: { min: 4, maks: 4, param: 's', f: ([s, a, n, b]: Nilai[]) => { const x = keAngka(a!), y = keAngka(n!); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; if (x < 1 || y < 0) return VAL('Posisi dimulai dari 1.'); const t = keTeks(s!), i = Math.trunc(x) - 1; return t.slice(0, i) + keTeks(b!) + t.slice(i + Math.trunc(y)); } },
  REPT: { min: 2, maks: 2, param: 's', f: ([s, n]: Nilai[]) => { const x = keAngka(n!), t = keTeks(s!); if (apakahGalat(x)) return x; return x < 0 || t.length * Math.trunc(x) > MAKS_TEKS ? VAL('Hasil ulangan terlalu panjang.') : t.repeat(Math.trunc(x)); } },
  EXACT: { min: 2, maks: 2, param: 's', f: ([a, b]: Nilai[]) => keTeks(a!) === keTeks(b!) },
  TEXTBEFORE: sisi(true), TEXTAFTER: sisi(false),
  TEXTSPLIT: { min: 2, maks: 6, param: 'saasss', f: ([v, k, b, abai, mode, isi]: [Nilai, Larik, Larik | undefined, Ops, Ops, Ops]) => {
    const t = keTeks(v), y = abai === undefined ? false : keLogika(abai), m = opsi(mode, 0); if (apakahGalat(y)) return y; if (apakahGalat(m)) return m;
    const ada = (l: Larik | undefined): string[] | null => (!l || l.flat().every((x) => x === null) ? null : pemisah(l)); const dk = ada(k), db = ada(b);
    if ((!dk && !db) || dk?.includes('') || db?.includes('')) return VAL('Pembatas belum diisi.');
    const saring = (o: string[]): string[] => (y ? o.filter((x) => x !== '') : o); const baris = (db ? saring(belah(t, db, m === 1)) : [t]).map((x) => (dk ? saring(belah(x, dk, m === 1)) : [x])).filter((x) => x.length);
    if (!baris.length) return galat('#CALC!', 'Tidak ada bagian teks yang tersisa.'); const K = Math.max(...baris.map((x) => x.length)); return baris.map((x) => Array.from({ length: K }, (_, i): Nilai => x[i] ?? (isi === undefined || isi === null ? NA() : isi)));
  } },
  NUMBERVALUE: { min: 1, maks: 3, param: 's', f: ([v, d, g]: [Nilai, Ops, Ops]) => {
    const ds = (d === undefined || d === null ? '.' : keTeks(d))[0], gs = (g === undefined || g === null ? ',' : keTeks(g))[0]; if (!ds || !gs || ds === gs) return VAL('Tanda desimal dan ribuan harus berbeda.');
    let t = keTeks(v).replace(/\s/g, ''); if (t === '') return 0; const p = /%*$/.exec(t)![0].length; t = p ? t.slice(0, -p) : t; const b = t.split(ds); if (b.length > 2 || (b[1] ?? '').includes(gs)) return VAL('Tanda desimal atau ribuan tidak pada tempatnya.');
    const s = b[0]!.split(gs).join('') + (b.length > 1 ? '.' + b[1] : ''); return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s) ? Number(s) / 100 ** p : VAL(`“${keTeks(v)}” tidak bisa dibaca sebagai angka.`);
  } },
  CHAR: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const n = keAngka(v); if (apakahGalat(n)) return n; const x = Math.trunc(n); return x < 1 || x > 255 ? VAL('Kode karakter 1 sampai 255.') : x >= 128 && x < 160 ? W1252[x - 128]! : String.fromCharCode(x); } },
  CODE: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const t = keTeks(v); if (!t) return VAL('Teksnya kosong.'); const i = W1252.indexOf(t[0]!), u = t.charCodeAt(0); return i >= 0 ? 128 + i : u < 256 ? u : 63; } },
  UNICHAR: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const n = keAngka(v); if (apakahGalat(n)) return n; const x = Math.trunc(n); return x < 1 || x > 0x10ffff ? VAL() : x >= 0xd800 && x < 0xe000 ? NA() : String.fromCodePoint(x); } },
  UNICODE: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => keTeks(v).codePointAt(0) ?? VAL('Teksnya kosong.') },
  FIXED: { min: 1, maks: 3, param: 's', f: ([v, d, tanpa]: [Nilai, Ops, Ops]) => { const n = keAngka(v), m = opsi(d, 2), t = tanpa === undefined ? false : keLogika(tanpa); if (apakahGalat(n)) return n; if (apakahGalat(m)) return m; if (apakahGalat(t)) return t; const x = Math.trunc(m); if (x > 127) return VAL(); return formatAngka(bulatkan(n, x), (t ? '0' : '#,##0') + (x > 0 ? '.' + '0'.repeat(Math.min(x, 30)) : ''), { desimal: '.', pemisah: ',' }); } },
  T: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => (typeof v === 'string' ? v : '') },
  N: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => (typeof v === 'number' ? v : v === true ? 1 : 0) },
  VALUETOTEXT: { min: 1, maks: 2, param: 's', terimaGalat: true, f: ([v, f]: [Nilai, Ops]) => { const m = opsi(f, 0); return apakahGalat(m) ? m : m !== 0 && m !== 1 ? VAL() : kutip(v, m === 1); } },
  ARRAYTOTEXT: { min: 1, maks: 2, param: 'as', f: ([l, f]: [Larik, Ops]) => { const m = opsi(f, 0); return apakahGalat(m) ? m : m === 1 ? `{${l.map((b) => b.map((v) => kutip(v, true)).join(',')).join(';')}}` : m === 0 ? l.flat().map((v) => kutip(v, false)).join(', ') : VAL(); } },
});
