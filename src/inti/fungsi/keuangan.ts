/** Cicilan, nilai uang terhadap waktu, dan arus kas. Uang keluar bertanda negatif, seperti Excel. */
import { apakahGalat, galat, keAngka, type Galat, type Larik, type Nilai } from '../nilai';
import { angkaF, jumlah, N, opsi } from './bantu';
import { daftarkan, kumpulAngka, type DefFungsi, type Hasil } from './daftar';

const NUM = (s = ''): Galat => galat('#NUM!', s);
/** Faktor anuitas: ((1+r)^n − 1)/r, stabil untuk r kecil. */
const anuitas = (r: number, n: number): number => (r === 0 ? n : Math.expm1(n * Math.log1p(r)) / r);
const pangkat = (r: number, n: number): number => (1 + r) ** n;
const awalBulan = (t: number): number => (t ? 1 : 0);
export const pmt = (r: number, n: number, pv: number, fv = 0, t = 0): number => -(pv * pangkat(r, n) + fv) / (anuitas(r, n) * (1 + r * awalBulan(t)));
export const fv = (r: number, n: number, p: number, pv = 0, t = 0): number => -(pv * pangkat(r, n) + p * (1 + r * awalBulan(t)) * anuitas(r, n));
const ipmt = (r: number, k: number, n: number, pv: number, f: number, t: number): number => { const p = pmt(r, n, pv, f, t); if (awalBulan(t)) return k === 1 ? 0 : (fv(r, k - 2, p, pv, 1) - p) * r; return fv(r, k - 1, p, pv, 0) * r; };
const periode = (bunga: boolean): DefFungsi => angkaF(4, 6, (r, k, n, pv, f = 0, t = 0) => { k = Math.trunc(k!); if (k < 1 || k > n!) return NUM('Periode harus antara 1 dan jumlah cicilan.'); const i = ipmt(r!, k, n!, pv!, f, t); return bunga ? i : pmt(r!, n!, pv!, f, t) - i; });
const kumulatif = (bunga: boolean): DefFungsi => angkaF(6, 6, (r, n, pv, a, z, t) => { a = Math.trunc(a!); z = Math.trunc(z!); if (r! <= 0 || n! <= 0 || pv! <= 0 || a < 1 || z < a || z > n! || (t !== 0 && t !== 1)) return NUM(); if (z - a > 100000) return NUM(); const p = pmt(r!, n!, pv!, 0, t), o: number[] = []; for (let k = a; k <= z; k++) { const i = ipmt(r!, k, n!, pv!, 0, t); o.push(bunga ? i : p - i); } return jumlah(o); });
/** Akar f di sekitar tebakan: Newton dengan turunan numerik, lalu bagi dua. */
function akar(f: (x: number) => number, tebak: number): number | Galat {
  let x = tebak;
  for (let i = 0; i < 60; i++) { const y = f(x); if (Math.abs(y) < 1e-11) return x; const h = Math.max(1e-7, Math.abs(x) * 1e-7), d = (f(x + h) - f(x - h)) / (2 * h); if (!Number.isFinite(d) || d === 0) break; const b = x - y / d; if (!Number.isFinite(b) || b <= -1) break; if (Math.abs(b - x) < 1e-13 * Math.max(1, Math.abs(b))) return b; x = b; }
  const titik = [-0.9999, -0.99, -0.9, -0.7, -0.5, -0.3, -0.1, -0.05, -0.01, 0, 0.01, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 100, 1000]; let baik: [number, number] | null = null;
  for (let i = 0; i + 1 < titik.length; i++) { const a = f(titik[i]!), b = f(titik[i + 1]!); if (Number.isFinite(a) && Number.isFinite(b) && a * b <= 0 && (!baik || Math.abs(titik[i]! - tebak) < Math.abs(baik[0] - tebak))) baik = [titik[i]!, titik[i + 1]!]; }
  if (!baik) return NUM('Tidak ditemukan suku bunga yang cocok.');
  let [a, b] = baik; const fa = f(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(m) * fa > 0) a = m; else b = m; } return (a + b) / 2;
}
const xnpv = (r: number, v: number[], t: number[]): number => jumlah(v.map((x, i) => x / (1 + r) ** ((t[i]! - t[0]!) / 365)));
function arusTanggal(v: Larik, t: Larik): [number[], number[]] | Galat { const a = v.flat(), b = t.flat(); if (a.length !== b.length) return NUM('Jumlah nilai dan tanggal harus sama.'); const p: number[] = [], q: number[] = []; for (let i = 0; i < a.length; i++) { const x = keAngka(a[i]!), y = keAngka(b[i]!); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; p.push(x); q.push(Math.floor(y)); } return q.some((x) => x < q[0]!) ? NUM('Tanggal pertama harus yang paling awal.') : [p, q]; }
const dwiTanda = (v: number[]): boolean => v.some((x) => x > 0) && v.some((x) => x < 0);
const hasil = (n: number): Nilai => (Number.isFinite(n) ? n : NUM());

daftarkan({
  PMT: angkaF(3, 5, (r, n, pv, f = 0, t = 0) => (n === 0 ? NUM('Jumlah cicilan tidak boleh nol.') : pmt(r!, n!, pv!, f, t))), FV: angkaF(3, 5, (r, n, p, pv = 0, t = 0) => fv(r!, n!, p!, pv, t)),
  PV: angkaF(3, 5, (r, n, p, f = 0, t = 0) => -(f + p! * (1 + r! * awalBulan(t)) * anuitas(r!, n!)) / pangkat(r!, n!) || 0),
  NPER: angkaF(3, 5, (r, p, pv, f = 0, t = 0) => { if (r === 0) return p === 0 ? NUM() : -(pv! + f) / p!; const q = p! * (1 + r! * awalBulan(t)) / r!, x = (q - f) / (pv! + q); return x <= 0 ? NUM('Cicilan terlalu kecil sehingga pinjaman tidak pernah lunas.') : Math.log(x) / Math.log1p(r!); }),
  RATE: angkaF(3, 6, (n, p, pv, f = 0, t = 0, g = 0.1) => (n! <= 0 ? NUM() : akar((r) => (pv! * pangkat(r, n!) + p! * (1 + r * awalBulan(t)) * anuitas(r, n!) + f) / Math.max(1, Math.abs(pv!), Math.abs(p!), Math.abs(f)), g))),
  IPMT: periode(true), PPMT: periode(false), CUMIPMT: kumulatif(true), CUMPRINC: kumulatif(false),
  NPV: { min: 2, maks: N, param: 'sr', f: ([r, ...a]: [Nilai, ...Hasil[]], c) => { const x = keAngka(r), n = kumpulAngka(a, c); if (apakahGalat(x)) return x; if (apakahGalat(n)) return n; return x === -1 ? galat('#DIV/0!') : hasil(jumlah(n.map((v, i) => v / (1 + x) ** (i + 1)))); } },
  IRR: { min: 1, maks: 2, param: 'rs', f: ([a, g]: [Hasil, Nilai | undefined], c) => { const n = kumpulAngka([a], c), t = opsi(g, 0.1); if (apakahGalat(n)) return n; if (apakahGalat(t)) return t; if (!dwiTanda(n)) return NUM('IRR butuh minimal satu arus keluar (negatif) dan satu arus masuk (positif).'); const s = Math.max(...n.map(Math.abs)); return akar((r) => jumlah(n.map((v, i) => v / s / (1 + r) ** i)), t); } },
  XNPV: { min: 3, maks: 3, param: 'saa', f: ([r, v, t]: [Nilai, Larik, Larik]) => { const x = keAngka(r), a = arusTanggal(v, t); if (apakahGalat(x)) return x; if (apakahGalat(a)) return a; return x <= -1 ? NUM() : hasil(xnpv(x, ...a)); } },
  XIRR: { min: 2, maks: 3, param: 'aas', f: ([v, t, g]: [Larik, Larik, Nilai | undefined]) => { const a = arusTanggal(v, t), x = opsi(g, 0.1); if (apakahGalat(a)) return a; if (apakahGalat(x)) return x; if (!dwiTanda(a[0])) return NUM('XIRR butuh arus masuk dan keluar.'); const s = Math.max(...a[0].map(Math.abs)); return akar((r) => xnpv(r, a[0], a[1]) / s, x); } },
  EFFECT: angkaF(2, 2, (r, n) => { n = Math.trunc(n!); return r! <= 0 || n < 1 ? NUM() : (1 + r! / n) ** n - 1; }), NOMINAL: angkaF(2, 2, (r, n) => { n = Math.trunc(n!); return r! <= 0 || n < 1 ? NUM() : n * ((1 + r!) ** (1 / n) - 1); }),
  SLN: angkaF(3, 3, (h, s, u) => (u === 0 ? galat('#DIV/0!', 'Umur pakai tidak boleh nol.') : (h! - s!) / u!)),
  RRI: angkaF(3, 3, (n, p, f) => (n! <= 0 || p === 0 || f! / p! < 0 ? NUM() : (f! / p!) ** (1 / n!) - 1)),
  PDURATION: angkaF(3, 3, (r, p, f) => (r! <= 0 || p! <= 0 || f! <= 0 ? NUM() : Math.log(f! / p!) / Math.log1p(r!))),
});
