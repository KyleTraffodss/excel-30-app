import { apakahGalat, bandingkan, dariSerial, galat, keAngka, keLogika, keTeks, serialDari, teksKeAngka, type Galat, type Larik, type Nilai } from '../nilai';
import { MAKS_BARIS, MAKS_KOLOM } from '../alamat';
import { formatAngka } from '../format';
import type { Simpul } from '../pengurai';
import { daftarkan, FungsiLambda, kumpulAngka, NA, Rujukan, type DefFungsi, type Hasil, type Konteks } from './daftar';
import { kriteria, pola, samaPersis } from './kriteria';

const N = 255;
/** Bantu fungsi skalar numerik: semua argumen dipaksa ke angka. */
export const angkaF = (min: number, maks: number, f: (...n: number[]) => Nilai): DefFungsi => ({ min, maks, param: 's', f: (a: Nilai[]) => { const n: number[] = []; for (const x of a) { const y = keAngka(x); if (apakahGalat(y)) return y; n.push(y); } const r = f(...n); return typeof r === 'number' && !Number.isFinite(r) ? galat('#NUM!') : r; } });
const gabungan = (f: (n: number[]) => Nilai): DefFungsi => ({ min: 1, maks: N, param: 'r', f: (a: Hasil[], c) => { const n = kumpulAngka(a, c); return apakahGalat(n) ? n : f(n); } });
export const bulatkan = (x: number, d: number): number => { d = Math.trunc(d); const p = 10 ** Math.abs(d); const y = d >= 0 ? Math.abs(x) * p : Math.abs(x) / p; const r = Math.round(Number(y.toPrecision(15))); return Math.sign(x) * (d >= 0 ? r / p : r * p) || 0; };
const arahkan = (x: number, d: number, naik: boolean): number => { d = Math.trunc(d); const p = 10 ** Math.abs(d); const y = Number((d >= 0 ? Math.abs(x) * p : Math.abs(x) / p).toPrecision(15)); const r = naik ? Math.ceil(y) : Math.floor(y); return Math.sign(x) * (d >= 0 ? r / p : r * p) || 0; };
export const jumlah = (n: number[]): number => { let s = 0, k = 0; for (const x of n) { const t = s + x; k += Math.abs(s) >= Math.abs(x) ? s - t + x : x - t + s; s = t; } return s + k; };

function logikaGabung(nama: 'AND' | 'OR' | 'XOR'): DefFungsi {
  return { min: 1, maks: N, param: 'r', f: (arg: Hasil[], c) => {
    let ada = false, benar = 0, salah = 0;
    for (const a of arg) { const rent = a instanceof Rujukan || Array.isArray(a); for (const brs of c.larik(a)) for (const v of brs) { if (rent && (v === null || typeof v === 'string')) continue; const l = keLogika(v); if (apakahGalat(l)) return l; ada = true; if (l) benar++; else salah++; } }
    if (!ada) return galat('#VALUE!', `${nama} belum menerima syarat yang bisa dinilai.`);
    return nama === 'AND' ? salah === 0 : nama === 'OR' ? benar > 0 : benar % 2 === 1;
  } };
}
/** Indeks baris-mayor yang memenuhi semua pasangan (rentang, kriteria). */
function cocokSemua(pasang: [Larik, Nilai][]): ((b: number, k: number) => boolean) | Galat {
  const p0 = pasang[0]![0]; const uji = pasang.map(([l, k]) => ({ l, f: kriteria(k) }));
  if (pasang.some(([l]) => l.length !== p0.length || l[0]!.length !== p0[0]!.length)) return galat('#VALUE!', 'Semua rentang syarat harus sama panjang.');
  return (b, k) => uji.every(({ l, f }) => f(l[b]![k]!));
}
function agregatIfs(olah: (n: number[]) => Nilai): DefFungsi {
  return { min: 3, maks: N, param: 'ras', ulang: 2, f: (arg: unknown[], c) => {
    if (arg.length % 2 === 0) return galat('#VALUE!', 'Setiap rentang syarat perlu pasangan kriterianya.');
    const nilai = c.larik(arg[0] as Hasil); const pasang: [Larik, Nilai][] = [];
    for (let i = 1; i < arg.length; i += 2) pasang.push([arg[i] as Larik, arg[i + 1] as Nilai]);
    if (pasang[0]![0].length !== nilai.length || pasang[0]![0][0]!.length !== nilai[0]!.length) return galat('#VALUE!', 'Rentang jumlah dan rentang syarat harus sama panjang.');
    const u = cocokSemua(pasang); if (apakahGalat(u)) return u;
    const n: number[] = [];
    for (let b = 0; b < nilai.length; b++) for (let k = 0; k < nilai[0]!.length; k++) if (u(b, k)) { const v = nilai[b]![k]!; if (apakahGalat(v)) return v; if (typeof v === 'number') n.push(v); }
    return olah(n);
  } };
}
function agregatIf(olah: (n: number[]) => Nilai): DefFungsi {
  return { min: 2, maks: 3, param: 'rsr', f: ([r, k, j]: [Hasil, Nilai, Hasil | undefined], c) => {
    const l = c.larik(r); let t: Larik = l;
    if (j instanceof Rujukan) { const a = j.area; t = c.larik(new Rujukan(j.lembar, { b1: a.b1, k1: a.k1, b2: Math.min(a.b1 + l.length - 1, MAKS_BARIS - 1), k2: Math.min(a.k1 + l[0]!.length - 1, MAKS_KOLOM - 1) })); } else if (j !== undefined) t = c.larik(j);
    const f = kriteria(k); const n: number[] = [];
    for (let b = 0; b < l.length; b++) for (let q = 0; q < l[0]!.length; q++) if (f(l[b]![q]!)) { const v = t[b]?.[q] ?? null; if (apakahGalat(v)) return v; if (typeof v === 'number') n.push(v); }
    return olah(n);
  } };
}
const rata = (n: number[]): Nilai => (n.length ? jumlah(n) / n.length : galat('#DIV/0!', 'Tidak ada angka yang bisa dirata-ratakan.'));

/** Cari posisi. mode 0 persis, -1 persis/lebih kecil, 1 persis/lebih besar, 2 wildcard. */
export function posisi(cari: Nilai, d: Nilai[], mode: number, arah: number): number {
  if (mode === 2 && typeof cari === 'string') { const p = pola(cari); const f = (v: Nilai): boolean => typeof v === 'string' && p.test(v); return arah < 0 ? d.findLastIndex(f) : d.findIndex(f); }
  let i = arah < 0 ? d.findLastIndex((v) => samaPersis(v, cari)) : d.findIndex((v) => samaPersis(v, cari));
  if (i >= 0 || mode === 0 || mode === 2) return i;
  let baik: Nilai = null;
  d.forEach((v, j) => { if (v === null || typeof v !== typeof cari) return; const s = bandingkan(v, cari); if ((mode < 0 ? s < 0 : s > 0) && (i < 0 || (mode < 0 ? bandingkan(v, baik) > 0 : bandingkan(v, baik) < 0))) { i = j; baik = v; } });
  return i;
}
/** Pencarian kira-kira MATCH tipe 1/-1 (pencarian biner seperti Excel). */
function posisiKira(cari: Nilai, d: Nilai[], tipe: number): number {
  let hasil = -1, lo = 0, hi = d.length - 1;
  while (lo <= hi) { let m = (lo + hi) >> 1; const awal = m; while (m >= lo && (d[m] === null || typeof d[m] !== typeof cari)) m--; if (m < lo) { lo = awal + 1; continue; } const s = bandingkan(d[m]!, cari); if (tipe > 0 ? s <= 0 : s >= 0) { hasil = m; lo = awal + 1; } else hi = m - 1; }
  return hasil;
}
const vlook = (datar: boolean): DefFungsi => ({ min: 3, maks: 4, param: 'sass', f: ([x, t0, n, r]: [Nilai, Larik, Nilai, Nilai | undefined]) => {
  const t = datar ? transpos(t0) : t0; const i = keAngka(n); if (apakahGalat(i)) return i;
  if (i < 1) return galat('#VALUE!', 'Nomor kolom/baris hasil dimulai dari 1.');
  if (Math.trunc(i) > t[0]!.length) return galat('#REF!', `Nomor ${Math.trunc(i)} melebihi ukuran tabel (${t[0]!.length}).`);
  const kira = r === undefined ? true : keLogika(r); if (apakahGalat(kira)) return kira;
  const d = t.map((b) => b[0]!); if (x === null) x = 0;
  const p = kira ? posisiKira(x, d, 1) : typeof x === 'string' && /[*?~]/.test(x) ? posisi(x, d, 2, 1) : posisi(x, d, 0, 1);
  return p < 0 ? NA(`“${keTeks(x)}” tidak ditemukan.`) : t[p]![Math.trunc(i) - 1] ?? 0;
} });
export const transpos = (l: Larik): Larik => l[0]!.map((_, k) => l.map((b) => b[k]!));
const datar = (l: Larik): Nilai[] => l.flat();
const kunciUnik = (b: Nilai[]): string => b.map((v) => (v === null ? 'k' : typeof v === 'string' ? 't' + v.toLowerCase() : apakahGalat(v) ? 'g' + v.kode : typeof v === 'number' ? 'n' + v : 'l' + v)).join('\u0001');
export const bandingUrut = (a: Nilai, b: Nilai, arah: number): number => { if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1; if (apakahGalat(a) || apakahGalat(b)) return apakahGalat(a) && apakahGalat(b) ? 0 : apakahGalat(a) ? 1 : -1; return bandingkan(a, b) * arah; };
const opsi = (v: Nilai | undefined, bawaan: number): number | Galat => (v === undefined || v === null ? bawaan : keAngka(v));
const tgl = (v: Nilai): number | Galat => { if (typeof v === 'string') { const n = teksKeAngka(v); return n === null ? galat('#VALUE!', `“${v}” masih berupa teks, bukan tanggal.`) : n; } const n = keAngka(v); return !apakahGalat(n) && n < 0 ? galat('#NUM!', 'Tanggal tidak boleh negatif.') : n; };
export const tanggalF = (f: (d: ReturnType<typeof dariSerial>, s: number) => Nilai): DefFungsi => ({ min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const n = tgl(v); return apakahGalat(n) ? n : f(dariSerial(n), n); } });
export const akhirBulan = (t: number, b: number): number => new Date(Date.UTC(t, b, 0)).getUTCDate();
function libur(l: Hasil | undefined, c: Konteks): Set<number> | Galat { const s = new Set<number>(); if (l === undefined) return s; for (const v of datar(c.larik(l))) { if (v === null) continue; const n = tgl(v); if (apakahGalat(n)) return n; s.add(Math.floor(n)); } return s; }
const akhirPekan = (s: number): boolean => { const w = ((s - 1) % 7 + 7) % 7; return w === 0 || w === 6; };
const kosongan = (s: Simpul | null | undefined): boolean => s === null || s === undefined;

daftarkan({
  SUM: gabungan(jumlah), AVERAGE: gabungan(rata), MIN: gabungan((n) => (n.length ? n.reduce((a, b) => Math.min(a, b)) : 0)), MAX: gabungan((n) => (n.length ? n.reduce((a, b) => Math.max(a, b)) : 0)),
  COUNT: { min: 1, maks: N, param: 'r', f: (arg: Hasil[], c) => { let n = 0; for (const a of arg) { if (a instanceof Rujukan || Array.isArray(a)) { for (const b of c.larik(a)) for (const v of b) if (typeof v === 'number') n++; } else { const v = c.tunggal(a); if (!apakahGalat(v) && !apakahGalat(keAngka(v))) n++; } } return n; } },
  COUNTA: { min: 1, maks: N, param: 'r', f: (arg: Hasil[], c) => { let n = 0; for (const a of arg) for (const b of c.larik(a)) for (const v of b) if (v !== null) n++; return n; } },
  COUNTBLANK: { min: 1, maks: 1, param: 'a', f: ([l]: [Larik]) => datar(l).filter((v) => v === null || v === '').length },
  ROUND: angkaF(2, 2, (x, d) => bulatkan(x!, d!)), ROUNDUP: angkaF(2, 2, (x, d) => arahkan(x!, d!, true)), ROUNDDOWN: angkaF(2, 2, (x, d) => arahkan(x!, d!, false)),
  INT: angkaF(1, 1, (x) => Math.floor(x!)), ABS: angkaF(1, 1, (x) => Math.abs(x!)), MOD: angkaF(2, 2, (x, y) => (y === 0 ? galat('#DIV/0!') : x! - y! * Math.floor(x! / y!))),
  SUMPRODUCT: { min: 1, maks: N, param: 'a', f: (arg: Larik[]) => { const p = arg[0]!; if (arg.some((l) => l.length !== p.length || l[0]!.length !== p[0]!.length)) return galat('#VALUE!', 'Semua rentang SUMPRODUCT harus sama ukuran.'); const n: number[] = []; for (let b = 0; b < p.length; b++) for (let k = 0; k < p[0]!.length; k++) { let x = 1; for (const l of arg) { const v = l[b]![k]!; if (apakahGalat(v)) return v; x *= typeof v === 'number' ? v : 0; } n.push(x); } return jumlah(n); } },
  // logika
  IF: { min: 2, maks: 3, param: 'l', f: (s: (Simpul | null)[], c) => {
    const u = c.hitung(s[0]!); const l = c.larik(u); const cabang = (y: boolean): Hasil => { const x = y ? s[1] : s[2]; return x === undefined ? false : x === null ? 0 : c.hitung(x); };
    if (l.length === 1 && l[0]!.length === 1) { const y = keLogika(l[0]![0]!); return apakahGalat(y) ? y : cabang(y); }
    const a = c.larik(cabang(true)), z = c.larik(cabang(false)); const amb = (x: Larik, b: number, k: number): Nilai => x[x.length === 1 ? 0 : b]?.[x[0]!.length === 1 ? 0 : k] ?? NA();
    const B = Math.max(l.length, a.length, z.length), K = Math.max(l[0]!.length, a[0]!.length, z[0]!.length);
    return Array.from({ length: B }, (_, b) => Array.from({ length: K }, (_, k) => { const y = keLogika(amb(l, b, k)); return apakahGalat(y) ? y : amb(y ? a : z, b, k); }));
  } },
  IFS: { min: 2, maks: 254, param: 'l', f: (s: Simpul[], c) => { if (s.length % 2) return NA('IFS butuh pasangan syarat dan hasil.'); for (let i = 0; i < s.length; i += 2) { const y = keLogika(c.tunggal(c.hitung(s[i]!))); if (apakahGalat(y)) return y; if (y) return kosongan(s[i + 1]) ? 0 : c.hitung(s[i + 1]!); } return NA('Tidak ada syarat IFS yang terpenuhi. Tambahkan TRUE sebagai penutup.'); } },
  SWITCH: { min: 3, maks: 254, param: 'l', f: (s: Simpul[], c) => { const x = c.tunggal(c.hitung(s[0]!)); if (apakahGalat(x)) return x; let i = 1; for (; i + 1 < s.length; i += 2) if (bandingkan(x, c.tunggal(c.hitung(s[i]!))) === 0) return c.hitung(s[i + 1]!); return i < s.length ? c.hitung(s[i]!) : NA(); } },
  AND: logikaGabung('AND'), OR: logikaGabung('OR'), XOR: logikaGabung('XOR'),
  NOT: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const l = keLogika(v); return apakahGalat(l) ? l : !l; } },
  TRUE: { min: 0, maks: 0, param: 's', f: () => true }, FALSE: { min: 0, maks: 0, param: 's', f: () => false },
  IFERROR: { min: 2, maks: 2, param: 'ss', terimaGalat: true, f: ([a, b]: [Nilai, Nilai]) => (apakahGalat(a) ? b ?? 0 : a) },
  IFNA: { min: 2, maks: 2, param: 'ss', terimaGalat: true, f: ([a, b]: [Nilai, Nilai]) => (apakahGalat(a) && a.kode === '#N/A' ? b ?? 0 : a) },
  // bersyarat
  SUMIF: agregatIf(jumlah), AVERAGEIF: agregatIf(rata), SUMIFS: agregatIfs(jumlah), AVERAGEIFS: agregatIfs(rata), MINIFS: agregatIfs((n) => (n.length ? n.reduce((a, b) => Math.min(a, b)) : 0)), MAXIFS: agregatIfs((n) => (n.length ? n.reduce((a, b) => Math.max(a, b)) : 0)),
  COUNTIF: { min: 2, maks: 2, param: 'as', f: ([l, k]: [Larik, Nilai]) => { const f = kriteria(k); let n = 0; for (const b of l) for (const v of b) if (f(v)) n++; return n; } },
  COUNTIFS: { min: 2, maks: 254, param: 'as', ulang: 2, f: (arg: unknown[]) => { if (arg.length % 2) return galat('#VALUE!'); const p: [Larik, Nilai][] = []; for (let i = 0; i < arg.length; i += 2) p.push([arg[i] as Larik, arg[i + 1] as Nilai]); const u = cocokSemua(p); if (apakahGalat(u)) return u; let n = 0; const l = p[0]![0]; for (let b = 0; b < l.length; b++) for (let k = 0; k < l[0]!.length; k++) if (u(b, k)) n++; return n; } },
  // teks
  LEN: { min: 1, maks: 1, param: 's', f: ([s]: [Nilai]) => keTeks(s).length },
  LEFT: { min: 1, maks: 2, param: 's', f: ([s, n]: [Nilai, Nilai | undefined]) => { const x = opsi(n, 1); return apakahGalat(x) ? x : x < 0 ? galat('#VALUE!') : keTeks(s).slice(0, Math.trunc(x)); } },
  RIGHT: { min: 1, maks: 2, param: 's', f: ([s, n]: [Nilai, Nilai | undefined]) => { const x = opsi(n, 1); if (apakahGalat(x)) return x; if (x < 0) return galat('#VALUE!'); const t = keTeks(s), m = Math.trunc(x); return m === 0 ? '' : t.slice(-m); } },
  MID: { min: 3, maks: 3, param: 's', f: ([s, a, n]: Nilai[]) => { const x = keAngka(a!), y = keAngka(n!); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; if (x < 1 || y < 0) return galat('#VALUE!', 'Posisi awal MID dihitung mulai dari 1.'); return keTeks(s!).substr(Math.trunc(x) - 1, Math.trunc(y)); } },
  TRIM: { min: 1, maks: 1, param: 's', f: ([s]: [Nilai]) => keTeks(s).replace(/ +/g, ' ').replace(/^ | $/g, '') },
  // eslint-disable-next-line no-control-regex
  CLEAN: { min: 1, maks: 1, param: 's', f: ([s]: [Nilai]) => keTeks(s).replace(/[\u0000-\u001f]/g, '') },
  SUBSTITUTE: { min: 3, maks: 4, param: 's', f: ([s, a, b, n]: Nilai[]) => { const t = keTeks(s!), x = keTeks(a!), y = keTeks(b!); if (x === '') return t; if (n === undefined) return t.split(x).join(y); const m = keAngka(n); if (apakahGalat(m)) return m; if (m < 1) return galat('#VALUE!'); let i = -1; for (let q = 0; q < Math.trunc(m); q++) { i = t.indexOf(x, i < 0 ? 0 : i + x.length); if (i < 0) return t; } return t.slice(0, i) + y + t.slice(i + x.length); } },
  TEXTJOIN: { min: 3, maks: 252, param: 'ssa', f: ([p, abai, ...l]: [Nilai, Nilai, ...Larik[]]) => { const y = keLogika(abai); if (apakahGalat(y)) return y; const o: string[] = []; for (const v of l.flat(2) as Nilai[]) { if (apakahGalat(v)) return v; const t = keTeks(v); if (!(y && t === '')) o.push(t); } return o.join(keTeks(p)); } },
  CONCAT: { min: 1, maks: N, param: 'a', f: (l: Larik[]) => { let o = ''; for (const v of l.flat(2)) { if (apakahGalat(v)) return v; o += keTeks(v); } return o; } },
  CONCATENATE: { min: 1, maks: N, param: 's', f: (a: Nilai[]) => a.map(keTeks).join('') },
  UPPER: { min: 1, maks: 1, param: 's', f: ([s]: [Nilai]) => keTeks(s).toUpperCase() }, LOWER: { min: 1, maks: 1, param: 's', f: ([s]: [Nilai]) => keTeks(s).toLowerCase() },
  PROPER: { min: 1, maks: 1, param: 's', f: ([s]: [Nilai]) => keTeks(s).toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase()) },
  VALUE: { min: 1, maks: 1, param: 's', f: ([s]: [Nilai]) => (typeof s === 'boolean' ? galat('#VALUE!') : keAngka(s)) },
  TEXT: { min: 2, maks: 2, param: 's', f: ([v, f]: [Nilai, Nilai]) => { const n = typeof v === 'string' ? teksKeAngka(v) : keAngka(v); return n === null ? keTeks(v) : apakahGalat(n) ? n : formatAngka(n, keTeks(f), { desimal: '.', pemisah: ',' }); } },
  // tanggal
  DATE: angkaF(3, 3, (t, b, h) => { t = Math.trunc(t!); if (t < 1900) t += 1900; const s = serialDari(t, Math.trunc(b!), Math.trunc(h!)); return s < 0 ? galat('#NUM!') : s; }),
  TODAY: { min: 0, maks: 0, param: 's', goyah: true, f: (_, c) => { const d = c.mesin.jam(); return serialDari(d.getFullYear(), d.getMonth() + 1, d.getDate()); } },
  NOW: { min: 0, maks: 0, param: 's', goyah: true, f: (_, c) => { const d = c.mesin.jam(); return serialDari(d.getFullYear(), d.getMonth() + 1, d.getDate()) + (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) / 86400; } },
  YEAR: tanggalF((d) => d.tahun), MONTH: tanggalF((d) => d.bulan), DAY: tanggalF((d) => d.hari),
  WEEKDAY: { min: 1, maks: 2, param: 's', f: ([v, t]: [Nilai, Nilai | undefined]) => { const n = tgl(v), m = opsi(t, 1); if (apakahGalat(n)) return n; if (apakahGalat(m)) return m; const w = ((Math.floor(n) - 1) % 7 + 7) % 7; if (m === 1) return w + 1; if (m === 2) return ((w + 6) % 7) + 1; if (m === 3) return (w + 6) % 7; if (m >= 11 && m <= 17) return ((w - (m - 10) + 7) % 7) + 1; return galat('#NUM!'); } },
  EOMONTH: { min: 2, maks: 2, param: 's', f: ([v, n]: Nilai[]) => { const s = tgl(v!), m = keAngka(n!); if (apakahGalat(s)) return s; if (apakahGalat(m)) return m; const d = dariSerial(s); return serialDari(d.tahun, d.bulan + Math.trunc(m) + 1, 0); } },
  EDATE: { min: 2, maks: 2, param: 's', f: ([v, n]: Nilai[]) => { const s = tgl(v!), m = keAngka(n!); if (apakahGalat(s)) return s; if (apakahGalat(m)) return m; const d = dariSerial(s), b = d.bulan + Math.trunc(m); return serialDari(d.tahun, b, Math.min(d.hari, akhirBulan(d.tahun, b))); } },
  NETWORKDAYS: { min: 2, maks: 3, param: 'ssr', f: ([a, z, l]: [Nilai, Nilai, Hasil | undefined], c) => { const x = tgl(a), y = tgl(z), h = libur(l, c); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; if (apakahGalat(h)) return h; const p = Math.floor(Math.min(x, y)), q = Math.floor(Math.max(x, y)); if (q - p > 200000) return galat('#NUM!'); let n = 0; for (let s = p; s <= q; s++) if (!akhirPekan(s) && !h.has(s)) n++; return x <= y ? n : -n; } },
  WORKDAY: { min: 2, maks: 3, param: 'ssr', f: ([a, n, l]: [Nilai, Nilai, Hasil | undefined], c) => { const x = tgl(a), m = keAngka(n), h = libur(l, c); if (apakahGalat(x)) return x; if (apakahGalat(m)) return m; if (apakahGalat(h)) return h; if (Math.abs(m) > 100000) return galat('#NUM!'); let s = Math.floor(x), sisa = Math.abs(Math.trunc(m)); const d = Math.sign(m); while (sisa > 0) { s += d; if (!akhirPekan(s) && !h.has(s)) sisa--; } return s; } },
  // pencarian
  VLOOKUP: vlook(false), HLOOKUP: vlook(true),
  MATCH: { min: 2, maks: 3, param: 'sas', f: ([x, l, t]: [Nilai, Larik, Nilai | undefined]) => { if (l.length > 1 && l[0]!.length > 1) return NA('MATCH hanya menerima satu baris atau satu kolom.'); const m = opsi(t, 1); if (apakahGalat(m)) return m; const d = datar(l); if (x === null) x = 0; const p = m === 0 ? posisi(x, d, typeof x === 'string' && /[*?~]/.test(x) ? 2 : 0, 1) : posisiKira(x, d, Math.sign(m)); return p < 0 ? NA(`“${keTeks(x)}” tidak ditemukan.`) : p + 1; } },
  XMATCH: { min: 2, maks: 4, param: 'sass', f: ([x, l, m, s]: [Nilai, Larik, Nilai | undefined, Nilai | undefined]) => { if (l.length > 1 && l[0]!.length > 1) return galat('#VALUE!'); const a = opsi(m, 0), b = opsi(s, 1); if (apakahGalat(a)) return a; if (apakahGalat(b)) return b; const p = posisi(x, datar(l), a, b); return p < 0 ? NA(`“${keTeks(x)}” tidak ditemukan.`) : p + 1; } },
  XLOOKUP: { min: 3, maks: 6, param: 'rarlss', f: ([x, l, h, hilang, m, s]: [Hasil, Larik, Hasil, Simpul | null | undefined, Nilai | undefined, Nilai | undefined], c) => {
    const a = opsi(m, 0), b = opsi(s, 1); if (apakahGalat(a)) return a; if (apakahGalat(b)) return b;
    const tegak = l[0]!.length === 1; if (!tegak && l.length > 1) return galat('#VALUE!', 'Rentang pencarian harus satu kolom atau satu baris.');
    const t = c.larik(h); if ((tegak ? t.length : t[0]!.length) !== l.flat().length) return galat('#VALUE!', 'Rentang cari dan rentang hasil harus sama panjang.');
    const d = datar(l); const satu = (v: Nilai): Nilai[] | Hasil => { if (apakahGalat(v)) return v; const p = posisi(v, d, a, b); if (p < 0) return kosongan(hilang) ? NA(`“${keTeks(v)}” tidak ditemukan.`) : c.hitung(hilang!); return tegak ? t[p]! : t.map((q) => q[p]!); };
    const xs = c.larik(x);
    if (xs.length === 1 && xs[0]!.length === 1) { const r = satu(xs[0]![0]!); if (!Array.isArray(r) || Array.isArray(r[0])) return r as Hasil; const baris = r as Nilai[]; return baris.length === 1 ? (baris[0] ?? 0) : tegak ? [baris] : baris.map((v) => [v]); }
    return xs.map((q) => q.flatMap((v) => { const r = satu(v); return Array.isArray(r) ? (xs[0]!.length === 1 ? (r as Nilai[]) : [(r as Nilai[])[0]!]) : [c.tunggal(r as Hasil)]; }));
  } },
  INDEX: { min: 2, maks: 3, param: 'rss', f: ([r, b, k]: [Hasil, Nilai, Nilai | undefined], c) => {
    const x = opsi(b, 0), y0 = opsi(k, 0); if (apakahGalat(x)) return x; if (apakahGalat(y0)) return y0;
    const a = r instanceof Rujukan ? r.area : null; const l = a ? null : c.larik(r); const B = a ? a.b2 - a.b1 + 1 : l!.length, K = a ? a.k2 - a.k1 + 1 : l![0]!.length;
    let i = Math.trunc(x), j = Math.trunc(y0); if (k === undefined && B === 1 && K > 1) { j = i; i = 1; } else if (k === undefined && K === 1) j = 1;
    if (i < 0 || j < 0 || i > B || j > K) return galat('#REF!', `Posisi baris ${i}, kolom ${j} di luar rentang ${B}×${K}.`);
    if (a) return new Rujukan((r as Rujukan).lembar, { b1: i ? a.b1 + i - 1 : a.b1, b2: i ? a.b1 + i - 1 : a.b2, k1: j ? a.k1 + j - 1 : a.k1, k2: j ? a.k1 + j - 1 : a.k2 });
    const bar = i ? [l![i - 1]!] : l!; const o = j ? bar.map((q) => [q[j - 1]!]) : bar; return o.length === 1 && o[0]!.length === 1 ? o[0]![0]! : o;
  } },
  CHOOSE: { min: 2, maks: N, param: 'sl', f: ([n, ...s]: [Nilai, ...Simpul[]], c) => { const i = keAngka(n); if (apakahGalat(i)) return i; const x = Math.trunc(i); return x < 1 || x > s.length ? galat('#VALUE!') : c.hitung(s[x - 1]!); } },
  ROW: { min: 0, maks: 1, param: 'r', f: ([r]: [Hasil | undefined], c) => { if (r === undefined) return c.b + 1; if (!(r instanceof Rujukan)) return galat('#VALUE!'); const n = r.area.b2 - r.area.b1 + 1; return n === 1 ? r.area.b1 + 1 : Array.from({ length: Math.min(n, 100000) }, (_, i) => [r.area.b1 + i + 1]); } },
  COLUMN: { min: 0, maks: 1, param: 'r', f: ([r]: [Hasil | undefined], c) => { if (r === undefined) return c.k + 1; if (!(r instanceof Rujukan)) return galat('#VALUE!'); const n = r.area.k2 - r.area.k1 + 1; return n === 1 ? r.area.k1 + 1 : [Array.from({ length: n }, (_, i) => r.area.k1 + i + 1)]; } },
  ROWS: { min: 1, maks: 1, param: 'r', f: ([r]: [Hasil], c) => (r instanceof Rujukan ? r.area.b2 - r.area.b1 + 1 : c.larik(r).length) }, COLUMNS: { min: 1, maks: 1, param: 'r', f: ([r]: [Hasil], c) => (r instanceof Rujukan ? r.area.k2 - r.area.k1 + 1 : c.larik(r)[0]!.length) },
  // larik dinamis
  UNIQUE: { min: 1, maks: 3, param: 'ass', f: ([l, kol, sekali]: [Larik, Nilai | undefined, Nilai | undefined]) => { const t = kol ? transpos(l) : l; const n = new Map<string, number>(); t.forEach((b) => n.set(kunciUnik(b), (n.get(kunciUnik(b)) ?? 0) + 1)); const ada = new Set<string>(); const o = t.filter((b) => { const u = kunciUnik(b); if (sekali ? n.get(u) !== 1 : ada.has(u)) return false; ada.add(u); return true; }); return o.length ? (kol ? transpos(o) : o) : galat('#CALC!', 'Tidak ada nilai unik.'); } },
  FILTER: { min: 2, maks: 3, param: 'aal', f: ([l, s, kosong]: [Larik, Larik, Simpul | null | undefined], c) => { const tegak = s[0]!.length === 1 && s.length === l.length; if (!tegak && !(s.length === 1 && s[0]!.length === l[0]!.length)) return galat('#VALUE!', 'Syarat FILTER harus sama panjang dengan datanya.'); const u: boolean[] = []; for (const v of datar(s)) { const y = keLogika(v); if (apakahGalat(y)) return y; u.push(y); } const o = tegak ? l.filter((_, i) => u[i]) : l.map((b) => b.filter((_, i) => u[i])); return o.length && o[0]!.length ? o : kosongan(kosong) ? galat('#CALC!', 'Tidak ada baris yang memenuhi syarat. Isi bagian ketiga FILTER untuk pesan saat kosong.') : c.hitung(kosong!); } },
  SORT: { min: 1, maks: 4, param: 'aaas', f: ([l, i, o, kol]: [Larik, Larik | undefined, Larik | undefined, Nilai | undefined]) => { const t = kol ? transpos(l) : l; const ix = i ? datar(i).map((v) => (v === null ? 1 : Number(v))) : [1], ar = o ? datar(o).map((v) => (v === null ? 1 : Number(v))) : [1]; if (ix.some((x) => !(x >= 1 && x <= t[0]!.length)) || ar.some((x) => x !== 1 && x !== -1)) return galat('#VALUE!', 'Nomor kolom urutan atau arah (1/-1) tidak sesuai.'); const r = [...t].sort((a, b) => { for (let q = 0; q < ix.length; q++) { const s = bandingUrut(a[ix[q]! - 1]!, b[ix[q]! - 1]!, ar[q] ?? ar[0]!); if (s) return s; } return 0; }); return kol ? transpos(r) : r; } },
  SORTBY: { min: 2, maks: 126, param: 'aas', ulang: 2, f: ([l, ...p]: [Larik, ...unknown[]]) => { const k: { d: Nilai[]; a: number }[] = []; for (let i = 0; i < p.length; i += 2) { const d = datar(p[i] as Larik), a = opsi(p[i + 1] as Nilai | undefined, 1); if (apakahGalat(a)) return a; if (d.length !== l.length || Math.abs(a) !== 1) return galat('#VALUE!'); k.push({ d, a }); } return l.map((b, i) => ({ b, i })).sort((x, y) => { for (const { d, a } of k) { const s = bandingUrut(d[x.i]!, d[y.i]!, a); if (s) return s; } return x.i - y.i; }).map((x) => x.b); } },
  SEQUENCE: { min: 1, maks: 4, param: 's', f: ([b, k, a, s]: Nilai[]) => { const x = opsi(b, 1), y = opsi(k, 1), m = opsi(a, 1), l = opsi(s, 1); for (const v of [x, y, m, l]) if (apakahGalat(v)) return v; const B = Math.trunc(x as number), K = Math.trunc(y as number); if (B < 1 || K < 1) return galat('#CALC!'); if (B * K > 200000) return galat('#NUM!', 'Deret terlalu besar.'); return Array.from({ length: B }, (_, i) => Array.from({ length: K }, (_, j) => (m as number) + (i * K + j) * (l as number))); } },
  VSTACK: { min: 1, maks: N, param: 'a', f: (l: Larik[]) => { const K = Math.max(...l.map((x) => x[0]!.length)); return l.flat().map((b) => Array.from({ length: K }, (_, i) => (i < b.length ? b[i]! : NA()))); } },
  HSTACK: { min: 1, maks: N, param: 'a', f: (l: Larik[]) => { const B = Math.max(...l.map((x) => x.length)); return Array.from({ length: B }, (_, i) => l.flatMap((x) => x[i] ?? x[0]!.map(() => NA()))); } },
  LET: { min: 3, maks: 253, param: 'l', f: (s: Simpul[], c) => { if (s.length % 2 === 0) return galat('#VALUE!', 'LET diakhiri dengan satu perhitungan.'); let lk = new Map(c.lingkup); for (let i = 0; i + 1 < s.length; i += 2) { const n = s[i]!; if (n.j !== 'nama') return galat('#NAME?', 'Nama di LET ditulis tanpa kutip dan tidak boleh mirip alamat sel.'); const v = c.hitung(s[i + 1]!, lk); lk = new Map(lk).set(n.nama.toLowerCase(), v); } return c.hitung(s.at(-1)!, lk); } },
  LAMBDA: { min: 1, maks: 254, param: 'l', f: (s: Simpul[], c) => { const p: string[] = []; for (const x of s.slice(0, -1)) { if (x.j !== 'nama') return galat('#VALUE!'); p.push(x.nama.toLowerCase()); } return new FungsiLambda(p, s.at(-1)!, c.lingkup); } },
  // informasi
  ISNUMBER: { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => typeof v === 'number' }, ISTEXT: { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => typeof v === 'string' },
  ISBLANK: { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => v === null }, ISERROR: { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => apakahGalat(v) }, ISNA: { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => apakahGalat(v) && v.kode === '#N/A' }, ISLOGICAL: { min: 1, maks: 1, param: 's', terimaGalat: true, f: ([v]: [Nilai]) => typeof v === 'boolean' },
  NA: { min: 0, maks: 0, param: 's', f: () => NA() },
});
