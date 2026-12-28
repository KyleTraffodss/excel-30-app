/** Alamat dinamis, pembentukan ulang larik, dan fungsi yang memakai LAMBDA. */
import { alamat, hurufKolom, kutipLembar, MAKS_BARIS, MAKS_KOLOM } from '../alamat';
import { apakahGalat, galat, keAngka, keLogika, keTeks, type Galat, type Larik, type Nilai } from '../nilai';
import { urai } from '../pengurai';
import { datar, N, opsi, posisiKira, transpos } from './bantu';
import { daftarkan, FungsiLambda, NA, Rujukan, type DefFungsi, type Hasil, type Konteks } from './daftar';

type Ops = Nilai | undefined;
const VAL = (s = ''): Galat => galat('#VALUE!', s);
const KOSONG = (): Galat => galat('#CALC!', 'Tidak ada baris atau kolom yang tersisa.');
const potong = (ambil: boolean): DefFungsi => ({ min: 2, maks: 3, param: 'ass', f: ([l, b, k]: [Larik, Ops, Ops]) => {
  const iris = <T,>(x: T[], n: Ops): T[] | Galat => { if (n === undefined || n === null) return x; const y = keAngka(n); if (apakahGalat(y)) return y; const m = Math.trunc(y); return ambil ? (m === 0 ? [] : m > 0 ? x.slice(0, m) : x.slice(m)) : m >= 0 ? x.slice(m) : x.slice(0, m); };
  const r = iris(l, b); if (apakahGalat(r)) return r; const o: Larik = []; for (const x of r) { const y = iris(x, k); if (apakahGalat(y)) return y; if (!y.length) return KOSONG(); o.push(y); } return o.length ? o : KOSONG();
} });
function pilihIndeks(n: number, arg: Larik[]): number[] | Galat { const o: number[] = []; for (const v of arg.flat(2)) { const x = keAngka(v); if (apakahGalat(x)) return x; const i = Math.trunc(x); if (i === 0 || Math.abs(i) > n) return VAL(`Nomor ${i} di luar jangkauan 1–${n}.`); o.push(i > 0 ? i - 1 : n + i); } return o; }
const rata1 = (tegak: boolean): DefFungsi => ({ min: 1, maks: 3, param: 'ass', f: ([l, abai, kol]: [Larik, Ops, Ops]) => { const m = opsi(abai, 0), k = kol === undefined ? false : keLogika(kol); if (apakahGalat(m)) return m; if (apakahGalat(k)) return k; if (m < 0 || m > 3) return VAL('Pilihan abaikan 0 sampai 3.'); const o = datar(k ? transpos(l) : l).filter((v) => !((m === 1 || m === 3) && v === null) && !((m === 2 || m === 3) && apakahGalat(v))); return !o.length ? KOSONG() : tegak ? o.map((v) => [v]) : [o]; } });
const lipat = (baris: boolean): DefFungsi => ({ min: 2, maks: 3, param: 'ass', f: ([l, n, isi]: [Larik, Nilai, Ops]) => { if (l.length > 1 && l[0]!.length > 1) return VAL('Butuh satu baris atau satu kolom.'); const x = keAngka(n); if (apakahGalat(x)) return x; const w = Math.trunc(x); if (w < 1) return galat('#NUM!'); const d = datar(l), o: Larik = []; for (let i = 0; i < d.length; i += w) { const b = d.slice(i, i + w); if (d.length > w) while (b.length < w) b.push(isi ?? NA()); o.push(b); } return baris ? o : transpos(o); } });
const lambda = (h: Hasil | undefined): FungsiLambda | Galat => (h instanceof FungsiLambda ? h : apakahGalat(h) ? h : VAL('Bagian terakhir harus berupa LAMBDA.'));
/** Hasil LAMBDA wajib satu nilai. */
const satuNilai = (h: Hasil, c: Konteks): Nilai => { if (h instanceof FungsiLambda) return galat('#CALC!'); if (h instanceof Rujukan || Array.isArray(h)) { const l = c.larik(h); return l.length > 1 || l[0]!.length > 1 ? galat('#CALC!', 'LAMBDA di sini harus menghasilkan satu nilai.') : l[0]![0] ?? 0; } return h; };
const per = (baris: boolean): DefFungsi => ({ min: 2, maks: 2, param: 'ar', f: ([l, h]: [Larik, Hasil], c) => { const f = lambda(h); if (apakahGalat(f)) return f; const o = (baris ? l : transpos(l)).map((b) => satuNilai(c.panggil(f, [baris ? [b] : b.map((v) => [v])]), c)); return baris ? o.map((v) => [v]) : [o]; } });

daftarkan({
  LOOKUP: { min: 2, maks: 3, param: 'saa', f: ([x, l, h]: [Nilai, Larik, Larik | undefined]) => { const mendatar = l[0]!.length > l.length; const d = h || l.length === 1 || l[0]!.length === 1 ? datar(l) : mendatar ? l[0]! : l.map((b) => b[0]!); const r = h ? datar(h) : l.length === 1 || l[0]!.length === 1 ? d : mendatar ? l.at(-1)! : l.map((b) => b.at(-1)!); const p = posisiKira(x ?? 0, d, 1); return p < 0 ? NA(`“${keTeks(x)}” lebih kecil dari semua data.`) : p >= r.length ? NA() : r[p] ?? 0; } },
  OFFSET: { min: 3, maks: 5, param: 'rssss', goyah: true, f: ([r, b, k, t, w]: [Hasil, Nilai, Nilai, Ops, Ops]) => {
    if (!(r instanceof Rujukan)) return VAL('OFFSET butuh alamat sel sebagai titik awal.'); const a = r.area; const n = [keAngka(b), keAngka(k), opsi(t, a.b2 - a.b1 + 1), opsi(w, a.k2 - a.k1 + 1)]; for (const v of n) if (apakahGalat(v)) return v; const [db, dk, h, l] = (n as number[]).map(Math.trunc) as [number, number, number, number]; if (h === 0 || l === 0) return galat('#REF!', 'Tinggi dan lebar tidak boleh nol.');
    const b0 = a.b1 + db, k0 = a.k1 + dk, x = { b1: h > 0 ? b0 : b0 + h + 1, b2: h > 0 ? b0 + h - 1 : b0, k1: l > 0 ? k0 : k0 + l + 1, k2: l > 0 ? k0 + l - 1 : k0 }; return x.b1 < 0 || x.k1 < 0 || x.b2 >= MAKS_BARIS || x.k2 >= MAKS_KOLOM ? galat('#REF!', 'Pergeseran keluar dari lembar.') : new Rujukan(r.lembar, x);
  } },
  INDIRECT: { min: 1, maks: 2, param: 's', goyah: true, f: ([v, a1]: [Nilai, Ops], c) => {
    let t = keTeks(v).trim(); const g = galat('#REF!', `“${t.slice(0, 60)}” bukan alamat sel yang sah.`); const gaya = a1 === undefined ? true : keLogika(a1); if (apakahGalat(gaya)) return gaya;
    if (!gaya) { const m = /^(?:(.+)!)?R(\[?-?\d+\]?)?C(\[?-?\d+\]?)?$/i.exec(t); if (!m) return g; const n = (s: string | undefined, kini: number): number => (s === undefined ? kini : s.startsWith('[') ? kini + Number(s.slice(1, -1)) : Number(s) - 1); const b = n(m[2], c.b), k = n(m[3], c.k); if (b < 0 || k < 0 || b >= MAKS_BARIS || k >= MAKS_KOLOM) return g; t = `${m[1] ? m[1] + '!' : ''}${alamat(b, k)}`; }
    try { const s = urai('=' + t); if (s.j !== 'ref' && s.j !== 'nama' && s.j !== 'tabel') return g; const h = c.hitung(s); return h instanceof Rujukan ? h : g; } catch { return g; }
  } },
  ADDRESS: { min: 2, maks: 5, param: 's', f: ([b, k, j, a1, l]: [Nilai, Nilai, Ops, Ops, Ops]) => { const x = keAngka(b), y = keAngka(k), m = opsi(j, 1), g = a1 === undefined || a1 === null ? true : keLogika(a1); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; if (apakahGalat(m)) return m; if (apakahGalat(g)) return g; const p = Math.trunc(x), q = Math.trunc(y), t = Math.trunc(m); if (p < 1 || q < 1 || p > MAKS_BARIS || q > MAKS_KOLOM || t < 1 || t > 4) return VAL('Nomor baris, kolom, atau jenis kunci di luar batas.'); const ab = t === 1 || t === 2, ak = t === 1 || t === 3; const s = g ? `${ak ? '$' : ''}${hurufKolom(q - 1)}${ab ? '$' : ''}${p}` : `R${ab ? p : `[${p}]`}C${ak ? q : `[${q}]`}`; return l === undefined ? s : `${l === null || l === '' ? '' : kutipLembar(keTeks(l))}!${s}`; } },
  TRANSPOSE: { min: 1, maks: 1, param: 'a', f: ([l]: [Larik]) => transpos(l) },
  TAKE: potong(true), DROP: potong(false),
  CHOOSECOLS: { min: 2, maks: N, param: 'a', f: ([l, ...i]: Larik[]) => { const p = pilihIndeks(l![0]!.length, i); return apakahGalat(p) ? p : l!.map((b) => p.map((k) => b[k]!)); } },
  CHOOSEROWS: { min: 2, maks: N, param: 'a', f: ([l, ...i]: Larik[]) => { const p = pilihIndeks(l!.length, i); return apakahGalat(p) ? p : p.map((b) => l![b]!); } },
  EXPAND: { min: 2, maks: 4, param: 'asss', f: ([l, b, k, isi]: [Larik, Ops, Ops, Ops]) => { const x = opsi(b, l.length), y = opsi(k, l[0]!.length); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; const B = Math.trunc(x), K = Math.trunc(y); if (B < l.length || K < l[0]!.length) return VAL('Ukuran baru tidak boleh lebih kecil dari asalnya.'); if (B * K > 200000) return galat('#NUM!'); return Array.from({ length: B }, (_, i) => Array.from({ length: K }, (_, j) => (i < l.length && j < l[0]!.length ? l[i]![j]! : isi ?? NA()))); } },
  TOCOL: rata1(true), TOROW: rata1(false), WRAPROWS: lipat(true), WRAPCOLS: lipat(false),
  AREAS: { min: 1, maks: 1, param: 'r', f: ([h]: [Hasil]) => (h instanceof Rujukan ? 1 : VAL()) },
  HYPERLINK: { min: 1, maks: 2, param: 's', f: ([u, n]: [Nilai, Ops]) => (n === undefined ? keTeks(u) : n ?? 0) },
  MAP: { min: 2, maks: N, param: 'r', f: (a: Hasil[], c) => { const f = lambda(a.at(-1)); if (apakahGalat(f)) return f; const l = a.slice(0, -1).map((h) => c.larik(h)); if (f.param.length !== l.length) return VAL('Jumlah nama di LAMBDA harus sama dengan jumlah rentang MAP.'); const B = Math.max(...l.map((x) => x.length)), K = Math.max(...l.map((x) => x[0]!.length)); return Array.from({ length: B }, (_, i) => Array.from({ length: K }, (_, j) => satuNilai(c.panggil(f, l.map((x) => (x[i] && j < x[i]!.length ? x[i]![j]! : NA()))), c))); } },
  REDUCE: { min: 3, maks: 3, param: 'rar', f: ([awal, l, h]: [Hasil, Larik, Hasil], c) => { const f = lambda(h); if (apakahGalat(f)) return f; let a: Hasil = awal instanceof Rujukan ? c.larik(awal) : awal; for (const v of datar(l)) { a = c.panggil(f, [a, v]); if (a instanceof Rujukan) a = c.larik(a); } return a; } },
  SCAN: { min: 3, maks: 3, param: 'rar', f: ([awal, l, h]: [Hasil, Larik, Hasil], c) => { const f = lambda(h); if (apakahGalat(f)) return f; let a = c.tunggal(awal); return l.map((b) => b.map((v) => (a = satuNilai(c.panggil(f, [a, v]), c)))); } },
  BYROW: per(true), BYCOL: per(false),
  MAKEARRAY: { min: 3, maks: 3, param: 'ssr', f: ([b, k, h]: [Nilai, Nilai, Hasil], c) => { const f = lambda(h), x = keAngka(b), y = keAngka(k); if (apakahGalat(f)) return f; if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; const B = Math.trunc(x), K = Math.trunc(y); if (B < 1 || K < 1) return VAL(); if (B * K > 200000) return galat('#NUM!'); return Array.from({ length: B }, (_, i) => Array.from({ length: K }, (_, j) => satuNilai(c.panggil(f, [i + 1, j + 1]), c))); } },
});
