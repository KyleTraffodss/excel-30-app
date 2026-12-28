/** Statistik ringkas, peringkat, persentil, dan regresi satu variabel. */
import { apakahGalat, galat, keAngka, keLogika, type Galat, type Larik, type Nilai } from '../nilai';
import { angkaF, datar, gabungan, jumlah, N, opsi, rata } from './bantu';
import { daftarkan, NA, Rujukan, type DefFungsi, type Hasil } from './daftar';

const NUM = (s = ''): Galat => galat('#NUM!', s);
const DIV = (s = ''): Galat => galat('#DIV/0!', s);
const mean = (n: number[]): number => jumlah(n) / n.length;
const jkd = (n: number[]): number => { const m = mean(n); return jumlah(n.map((x) => (x - m) ** 2)); };
const terurut = (n: number[]): number[] => [...n].sort((a, b) => a - b);
const varianSampel = (n: number[]): Nilai => (n.length < 2 ? DIV('Butuh minimal dua angka.') : jkd(n) / (n.length - 1));
const varianPopulasi = (n: number[]): Nilai => (n.length < 1 ? DIV('Belum ada angka.') : jkd(n) / n.length);
const akar = (v: Nilai): Nilai => (typeof v === 'number' ? Math.sqrt(v) : v);
const median = (n: number[]): Nilai => { if (!n.length) return NUM('Belum ada angka.'); const s = terurut(n), t = s.length >> 1; return s.length % 2 ? s[t]! : (s[t - 1]! + s[t]!) / 2; };
function modusSemua(n: number[]): number[] { const m = new Map<number, number>(); for (const x of n) m.set(x, (m.get(x) ?? 0) + 1); let p = 1; for (const c of m.values()) p = Math.max(p, c); return p < 2 ? [] : [...m].filter(([, c]) => c === p).map(([x]) => x); }
const modus = (n: number[]): Nilai => modusSemua(n)[0] ?? NA('Tidak ada angka yang muncul lebih dari sekali.');
export const kelompokStatistik = { varianSampel, varianPopulasi, simpanganSampel: (n: number[]): Nilai => akar(varianSampel(n)), simpanganPopulasi: (n: number[]): Nilai => akar(varianPopulasi(n)), median, modus };

/** `s` harus sudah terurut naik. */
export function persentil(s: number[], k: number, eksklusif: boolean): Nilai {
  const n = s.length; if (!n) return NUM('Belum ada angka.');
  if (eksklusif ? k <= 0 || k >= 1 : k < 0 || k > 1) return NUM('Persentil ditulis antara 0 dan 1.');
  const p = eksklusif ? k * (n + 1) - 1 : k * (n - 1); if (p < -1e-12 || p > n - 1 + 1e-12) return NUM('Data terlalu sedikit untuk persentil itu.');
  const i = Math.min(n - 1, Math.max(0, Math.floor(p + 1e-12))), z = s[i + 1]; return z === undefined ? s[i]! : s[i]! + Math.max(0, p - i) * (z - s[i]!);
}
/** Angka asli di dalam larik; galat pertama dikembalikan. */
function angkaLarik(l: Larik): number[] | Galat { const o: number[] = []; for (const b of l) for (const v of b) { if (apakahGalat(v)) return v; if (typeof v === 'number') o.push(v); } return o; }
/** Larik + satu skalar k. */
const denganK = (f: (s: number[], k: number) => Nilai): DefFungsi => ({ min: 2, maks: 2, param: 'as', f: ([l, k]: [Larik, Nilai]) => { const n = angkaLarik(l), x = keAngka(k); return apakahGalat(n) ? n : apakahGalat(x) ? x : f(terurut(n), x); } });
/** Pasangan angka dari dua rentang sama panjang; pasangan yang salah satunya bukan angka dilewati. */
function pasang(a: Larik, b: Larik): [number[], number[]] | Galat {
  const x = datar(a), y = datar(b); if (x.length !== y.length) return NA('Kedua rentang harus sama panjang.');
  const p: number[] = [], q: number[] = []; for (let i = 0; i < x.length; i++) { const u = x[i]!, v = y[i]!; if (apakahGalat(u)) return u; if (apakahGalat(v)) return v; if (typeof u === 'number' && typeof v === 'number') { p.push(u); q.push(v); } } return [p, q];
}
const hasilKali = (x: number[], y: number[]): number => { const a = mean(x), b = mean(y); return jumlah(x.map((v, i) => (v - a) * (y[i]! - b))); };
const duaDeret = (f: (x: number[], y: number[]) => Nilai): DefFungsi => ({ min: 2, maks: 2, param: 'a', f: ([a, b]: [Larik, Larik]) => { const p = pasang(a, b); return apakahGalat(p) ? p : p[0].length ? f(...p) : DIV('Belum ada pasangan angka.'); } });
const korelasi = (x: number[], y: number[]): Nilai => { const s = Math.sqrt(jkd(x) * jkd(y)); return s === 0 ? DIV('Semua angka di salah satu rentang sama.') : hasilKali(x, y) / s; };
/** Garis kuadrat terkecil y = m·x + c. */
function garis(y: number[], x: number[], konstan = true): { m: number; c: number } | Galat { if (!x.length) return DIV(); if (!konstan) { const s = jumlah(x.map((v) => v * v)); return s === 0 ? DIV() : { m: jumlah(x.map((v, i) => v * y[i]!)) / s, c: 0 }; } const s = jkd(x); if (s === 0) return DIV('Semua nilai x sama.'); const m = hasilKali(x, y) / s; return { m, c: mean(y) - m * mean(x) }; }
const ramal: DefFungsi = { min: 3, maks: 3, param: 'saa', f: ([t, y, x]: [Nilai, Larik, Larik]) => { const n = keAngka(t), p = pasang(y, x); if (apakahGalat(n)) return n; if (apakahGalat(p)) return p; const g = garis(...p); return apakahGalat(g) ? g : g.c + g.m * n; } };
/** Rujukan/larik: teks = 0, TRUE = 1; sel kosong dilewati. */
const gabunganA = (f: (n: number[]) => Nilai): DefFungsi => ({ min: 1, maks: N, param: 'r', f: (arg: Hasil[], c) => { const o: number[] = []; for (const a of arg) { const rent = a instanceof Rujukan || Array.isArray(a); for (const b of c.larik(a)) for (const v of b) { if (apakahGalat(v)) return v; if (rent) { if (v !== null) o.push(typeof v === 'number' ? v : v === true ? 1 : 0); } else { const n = keAngka(v); if (apakahGalat(n)) return n; o.push(n); } } } return f(o); } });
const peringkat = (rataan: boolean): DefFungsi => ({ min: 2, maks: 3, param: 'sas', f: ([x, l, o]: [Nilai, Larik, Nilai | undefined]) => { const n = keAngka(x), d = angkaLarik(l), a = opsi(o, 0); if (apakahGalat(n)) return n; if (apakahGalat(d)) return d; if (apakahGalat(a)) return a; const sama = d.filter((v) => v === n).length; if (!sama) return NA('Angka itu tidak ada di dalam daftar peringkat.'); const p = d.filter((v) => (a ? v < n : v > n)).length + 1; return rataan ? p + (sama - 1) / 2 : p; } });
const kuartil = (eks: boolean): DefFungsi => denganK((s, k) => { const q = Math.trunc(k); return q < 0 || q > 4 || (eks && (q === 0 || q === 4)) ? NUM(eks ? 'Kuartil 1 sampai 3.' : 'Kuartil 0 sampai 4.') : persentil(s, q / 4, eks); });
const persenInc = denganK((s, k) => persentil(s, k, false)), rank = peringkat(false), modusF = gabungan(modus);
const sampel = gabungan(kelompokStatistik.simpanganSampel), populasi = gabungan(kelompokStatistik.simpanganPopulasi), vs = gabungan(varianSampel), vp = gabungan(varianPopulasi);
const minmaks = (f: (a: number, b: number) => number) => (n: number[]): Nilai => (n.length ? n.reduce((a, b) => f(a, b)) : 0);

daftarkan({
  MEDIAN: gabungan(median), 'MODE.SNGL': modusF, MODE: modusF, 'MODE.MULT': gabungan2((n) => { const m = modusSemua(n); return m.length ? m.map((x) => [x]) : NA('Tidak ada angka yang muncul lebih dari sekali.'); }),
  'STDEV.S': sampel, STDEV: sampel, 'STDEV.P': populasi, STDEVP: populasi, 'VAR.S': vs, VAR: vs, 'VAR.P': vp, VARP: vp,
  LARGE: denganK((s, k) => { const i = Math.ceil(k); return i < 1 || i > s.length ? NUM('Urutan yang diminta melebihi jumlah angka.') : s[s.length - i]!; }), SMALL: denganK((s, k) => { const i = Math.ceil(k); return i < 1 || i > s.length ? NUM('Urutan yang diminta melebihi jumlah angka.') : s[i - 1]!; }),
  'RANK.EQ': rank, RANK: rank, 'RANK.AVG': peringkat(true),
  'PERCENTILE.INC': persenInc, PERCENTILE: persenInc, 'PERCENTILE.EXC': denganK((s, k) => persentil(s, k, true)), 'QUARTILE.INC': kuartil(false), QUARTILE: kuartil(false), 'QUARTILE.EXC': kuartil(true),
  'PERCENTRANK.INC': { min: 2, maks: 3, param: 'ass', f: ([l, x, d]: [Larik, Nilai, Nilai | undefined]) => { const a = angkaLarik(l), n = keAngka(x), g = opsi(d, 3); if (apakahGalat(a)) return a; if (apakahGalat(n)) return n; if (apakahGalat(g)) return g; if (!a.length || g < 1) return NUM(); const s = terurut(a); if (n < s[0]! || n > s.at(-1)!) return NA('Angka itu di luar jangkauan data.'); if (s.length === 1) return 1; const i = s.findLastIndex((v) => v <= n), awal = s.indexOf(s[i]!); const p = s[i] === n ? awal : i + (n - s[i]!) / (s[i + 1]! - s[i]!); const q = 10 ** Math.trunc(g); return Math.floor(Number(((p / (s.length - 1)) * q).toPrecision(14))) / q; } },
  CORREL: duaDeret(korelasi), PEARSON: duaDeret(korelasi), RSQ: duaDeret((y, x) => { const r = korelasi(x, y); return typeof r === 'number' ? r * r : r; }),
  'COVARIANCE.P': duaDeret((x, y) => hasilKali(x, y) / x.length), 'COVARIANCE.S': duaDeret((x, y) => (x.length < 2 ? DIV() : hasilKali(x, y) / (x.length - 1))),
  SLOPE: duaDeret((y, x) => { const g = garis(y, x); return apakahGalat(g) ? g : g.m; }), INTERCEPT: duaDeret((y, x) => { const g = garis(y, x); return apakahGalat(g) ? g : g.c; }),
  'FORECAST.LINEAR': ramal, FORECAST: ramal,
  TREND: { min: 1, maks: 4, param: 'aaas', f: ([y, x, bx, k]: [Larik, Larik | undefined, Larik | undefined, Nilai | undefined]) => {
    const kosong = (l: Larik | undefined): boolean => !l || (l.length === 1 && l[0]!.length === 1 && l[0]![0] === null); const deret = (l: Larik): Larik => { let i = 0; return l.map((b) => b.map(() => ++i)); };
    const xs = kosong(x) ? deret(y) : x!; const kon = k === undefined ? true : keLogika(k); if (apakahGalat(kon)) return kon; if (xs.length !== y.length || xs[0]!.length !== y[0]!.length) return galat('#REF!', 'Simulasi TREND hanya mendukung satu variabel x yang seukuran dengan y.');
    if ([y, xs].some((l) => l.flat().some((v) => typeof v !== 'number'))) return [...y.flat(), ...xs.flat()].find(apakahGalat) ?? galat('#VALUE!', 'Semua sel TREND harus berisi angka.');
    const g = garis(y.flat() as number[], xs.flat() as number[], kon); if (apakahGalat(g)) return g; return (kosong(bx) ? xs : bx!).map((b) => b.map((v) => { const n = keAngka(v); return apakahGalat(n) ? n : g.c + g.m * n; }));
  } },
  GEOMEAN: gabungan((n) => (!n.length || n.some((x) => x <= 0) ? NUM('Semua angka harus lebih dari nol.') : Math.exp(mean(n.map(Math.log))))), HARMEAN: gabungan((n) => (!n.length || n.some((x) => x <= 0) ? NUM('Semua angka harus lebih dari nol.') : n.length / jumlah(n.map((x) => 1 / x)))),
  AVEDEV: gabungan((n) => { if (!n.length) return NUM(); const m = mean(n); return mean(n.map((x) => Math.abs(x - m))); }), DEVSQ: gabungan((n) => (n.length ? jkd(n) : NUM())),
  TRIMMEAN: denganK((s, p) => { if (p < 0 || p >= 1 || !s.length) return NUM(); const b = Math.floor((s.length * p) / 2 + 1e-12); return mean(s.slice(b, s.length - b)); }),
  STANDARDIZE: angkaF(3, 3, (x, m, s) => (s! <= 0 ? NUM('Simpangan baku harus lebih dari nol.') : (x! - m!) / s!)),
  AVERAGEA: gabunganA(rata), MAXA: gabunganA(minmaks(Math.max)), MINA: gabunganA(minmaks(Math.min)),
  FREQUENCY: { min: 2, maks: 2, param: 'a', f: ([d, k]: [Larik, Larik]) => { const n = angkaLarik(d), b = angkaLarik(k); if (apakahGalat(n)) return n; if (apakahGalat(b)) return b; const o = new Array<number>(b.length + 1).fill(0), urut = b.map((v, i) => ({ v, i })).sort((x, y) => x.v - y.v); for (const x of n) { const p = urut.find((u) => x <= u.v); o[p ? p.i : b.length]!++; } return o.map((x) => [x]); } },
});
function gabungan2(f: (n: number[]) => Hasil): DefFungsi { return { min: 1, maks: N, param: 'a', f: (l: Larik[]) => { const n = angkaLarik(l.flat()); return apakahGalat(n) ? n : f(n); } }; }
