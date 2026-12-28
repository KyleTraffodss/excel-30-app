/** Matematika, trigonometri dasar, matriks, SUBTOTAL dan AGGREGATE. */
import { apakahGalat, galat, keAngka, keLogika, keTeks, type Galat, type Larik, type Nilai } from '../nilai';
import { angkaF, arahkan, gabungan, jumlah, N, opsi, rata } from './bantu';
import { daftarkan, Rujukan, type DefFungsi, type Hasil, type Konteks } from './daftar';
import { kelompokStatistik, persentil } from './statistik';

const bersih = (x: number): number => Number(x.toPrecision(15));
const NUM = (s = ''): Galat => galat('#NUM!', s);
const DIV = (s = 'Pembaginya nol.'): Galat => galat('#DIV/0!', s);
/** Bulatkan rasio x/s dengan fungsi arah lalu kembalikan ke skala s. */
const kelipatan = (x: number, s: number, f: (n: number) => number): number => bersih(f(bersih(x / s)) * s) || 0;
const pembulat = (nama: string, f: (n: number) => number, nolGalat: boolean): DefFungsi => angkaF(2, 2, (x, s) => (s === 0 ? (nolGalat && x !== 0 ? DIV() : 0) : x! > 0 && s! < 0 ? NUM(`${nama}: angka positif butuh kelipatan positif.`) : kelipatan(x!, s!, f)));
const pembulatMath = (naik: boolean): DefFungsi => angkaF(1, 3, (x, s = 1, m = 0) => { const p = Math.abs(s); if (p === 0) return 0; const keAtas = naik !== (x! < 0 && m !== 0); return kelipatan(x!, p, keAtas ? Math.ceil : Math.floor); });
const fpb = (a: number, b: number): number => { while (b) [a, b] = [b, a % b]; return a; };
const faktorial = (n: number): number => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
/** Kombinasi/permutasi dikalikan bertahap agar tidak meluap. */
const permutasi = (n: number, k: number): number => { let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; };
const kombinasi = (n: number, k: number): number => { k = Math.min(k, n - k); let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
const bulatPos = (f: (n: number, k: number) => number): DefFungsi => angkaF(2, 2, (n, k) => { n = Math.trunc(n!); k = Math.trunc(k!); return n < 0 || k < 0 || n < k ? NUM() : f(n, k); });
const bulatSemua = (f: (n: number[]) => number): DefFungsi => gabungan((n) => { const b = n.map(Math.trunc); return b.some((x) => x < 0) ? NUM('Semua angka harus nol atau lebih.') : f(b); });
const ROMAWI: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
function pasangan(f: (x: number, y: number) => number): DefFungsi {
  return { min: 2, maks: 2, param: 'a', f: ([a, b]: [Larik, Larik]) => { const x = a.flat(), y = b.flat(); if (x.length !== y.length) return galat('#N/A', 'Kedua rentang harus sama panjang.'); const o: number[] = []; for (let i = 0; i < x.length; i++) { const p = x[i]!, q = y[i]!; if (apakahGalat(p)) return p; if (apakahGalat(q)) return q; if (typeof p === 'number' && typeof q === 'number') o.push(f(p, q)); } return jumlah(o); } };
}

/** Isi rujukan tanpa baris tersaring, sel ber-SUBTOTAL, atau galat, sesuai pilihan. */
function isiTampak(h: Hasil, c: Konteks, lewati: { sembunyi: boolean; bersarang: boolean; galat: boolean }): Nilai[] {
  const l = c.larik(h), o: Nilai[] = [];
  const r = h instanceof Rujukan ? h : null;
  const tutup = r && lewati.sembunyi && r.lembar.meta.barisSembunyi.length ? new Set(r.lembar.meta.barisSembunyi) : null;
  for (let b = 0; b < l.length; b++) {
    if (tutup?.has(r!.area.b1 + b)) continue;
    for (let k = 0; k < l[b]!.length; k++) {
      const v = l[b]![k]!;
      if (lewati.galat && apakahGalat(v)) continue;
      if (r && lewati.bersarang) { const f = r.lembar.sel.get((r.area.b1 + b) * 16384 + r.area.k1 + k)?.f; if (f !== undefined && /\b(?:SUBTOTAL|AGGREGATE)\s*\(/i.test(f)) continue; }
      o.push(v);
    }
  }
  return o;
}
const angkaDari = (v: Nilai[]): number[] | Galat => { const o: number[] = []; for (const x of v) { if (apakahGalat(x)) return x; if (typeof x === 'number') o.push(x); } return o; };
/** Nomor fungsi 1–13 bersama SUBTOTAL dan AGGREGATE. */
function ringkas(no: number, v: Nilai[]): Nilai {
  if (no === 2) return v.filter((x) => typeof x === 'number').length;
  if (no === 3) return v.filter((x) => x !== null).length;
  const n = angkaDari(v); if (apakahGalat(n)) return n;
  switch (no) {
    case 1: return rata(n);
    case 4: return n.length ? n.reduce((a, b) => Math.max(a, b)) : 0;
    case 5: return n.length ? n.reduce((a, b) => Math.min(a, b)) : 0;
    case 6: return n.length ? n.reduce((a, b) => a * b) : 0;
    case 7: return kelompokStatistik.simpanganSampel(n); case 8: return kelompokStatistik.simpanganPopulasi(n);
    case 9: return jumlah(n);
    case 10: return kelompokStatistik.varianSampel(n); case 11: return kelompokStatistik.varianPopulasi(n);
    case 12: return kelompokStatistik.median(n); case 13: return kelompokStatistik.modus(n);
    default: return galat('#VALUE!', `Nomor fungsi ${no} tidak dikenal.`);
  }
}

daftarkan({
  SIGN: angkaF(1, 1, (x) => Math.sign(x!)), PI: { min: 0, maks: 0, param: 's', f: () => Math.PI },
  SQRT: angkaF(1, 1, (x) => (x! < 0 ? NUM('Akar dari angka negatif tidak bisa dihitung.') : Math.sqrt(x!))),
  POWER: angkaF(2, 2, (x, y) => (x === 0 && y === 0 ? NUM() : x === 0 && y! < 0 ? DIV() : x! ** y!)),
  EXP: angkaF(1, 1, (x) => Math.exp(x!)), LN: angkaF(1, 1, (x) => (x! <= 0 ? NUM() : Math.log(x!))), LOG10: angkaF(1, 1, (x) => (x! <= 0 ? NUM() : Math.log10(x!))),
  LOG: angkaF(1, 2, (x, b = 10) => (x! <= 0 || b <= 0 ? NUM() : b === 1 ? DIV() : b === 10 ? Math.log10(x!) : b === 2 ? Math.log2(x!) : Math.log(x!) / Math.log(b))),
  PRODUCT: gabungan((n) => (n.length ? n.reduce((a, b) => a * b) : 0)), SUMSQ: gabungan((n) => jumlah(n.map((x) => x * x))),
  QUOTIENT: angkaF(2, 2, (x, y) => (y === 0 ? DIV() : Math.trunc(x! / y!) || 0)), TRUNC: angkaF(1, 2, (x, d = 0) => arahkan(x!, d, false)),
  EVEN: angkaF(1, 1, (x) => Math.sign(x!) * Math.ceil(Math.abs(x!) / 2) * 2 || 0), ODD: angkaF(1, 1, (x) => { const a = Math.abs(x!); return (x! < 0 ? -1 : 1) * (a <= 1 ? 1 : Math.ceil((a - 1) / 2) * 2 + 1); }),
  CEILING: pembulat('CEILING', Math.ceil, false), FLOOR: pembulat('FLOOR', Math.floor, true), 'CEILING.MATH': pembulatMath(true), 'FLOOR.MATH': pembulatMath(false),
  MROUND: angkaF(2, 2, (x, m) => (x === 0 || m === 0 ? 0 : Math.sign(x!) !== Math.sign(m!) ? NUM('Tanda angka dan kelipatannya harus sama.') : kelipatan(x!, m!, (r) => Math.floor(r + 0.5)))),
  GCD: bulatSemua((n) => n.reduce(fpb, 0)), LCM: bulatSemua((n) => (n.includes(0) ? 0 : n.reduce((a, b) => (a / fpb(a, b)) * b, 1))),
  FACT: angkaF(1, 1, (x) => (x! < 0 || x! >= 171 ? NUM() : faktorial(Math.trunc(x!)))), COMBIN: bulatPos(kombinasi), PERMUT: bulatPos(permutasi),
  RAND: { min: 0, maks: 0, param: 's', goyah: true, f: (_, c) => c.mesin.acak() },
  RANDBETWEEN: { min: 2, maks: 2, param: 's', goyah: true, f: ([a, b]: Nilai[], c) => { const x = keAngka(a!), y = keAngka(b!); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; const p = Math.ceil(x), q = Math.floor(y); return p > q ? NUM('Batas bawah lebih besar dari batas atas.') : p + Math.floor(c.mesin.acak() * (q - p + 1)); } },
  RANDARRAY: { min: 0, maks: 5, param: 's', goyah: true, f: ([b, k, a, z, u]: (Nilai | undefined)[], c) => { const n = [opsi(b, 1), opsi(k, 1), opsi(a, 0), opsi(z, 1)]; for (const v of n) if (apakahGalat(v)) return v; const [B, K, p, q] = n as [number, number, number, number]; const bulat = u === undefined ? false : keLogika(u); if (apakahGalat(bulat)) return bulat; if (B < 1 || K < 1) return galat('#CALC!'); if (p > q || (bulat && (!Number.isInteger(p) || !Number.isInteger(q)))) return galat('#VALUE!'); if (B * K > 200000) return NUM(); return Array.from({ length: Math.trunc(B) }, () => Array.from({ length: Math.trunc(K) }, () => (bulat ? p + Math.floor(c.mesin.acak() * (q - p + 1)) : p + c.mesin.acak() * (q - p)))); } },
  RADIANS: angkaF(1, 1, (x) => (x! * Math.PI) / 180), DEGREES: angkaF(1, 1, (x) => (x! * 180) / Math.PI),
  SIN: angkaF(1, 1, (x) => Math.sin(x!)), COS: angkaF(1, 1, (x) => Math.cos(x!)), TAN: angkaF(1, 1, (x) => Math.tan(x!)),
  ASIN: angkaF(1, 1, (x) => (Math.abs(x!) > 1 ? NUM() : Math.asin(x!))), ACOS: angkaF(1, 1, (x) => (Math.abs(x!) > 1 ? NUM() : Math.acos(x!))), ATAN: angkaF(1, 1, (x) => Math.atan(x!)),
  ATAN2: angkaF(2, 2, (x, y) => (x === 0 && y === 0 ? DIV() : Math.atan2(y!, x!))),
  SUMXMY2: pasangan((x, y) => (x - y) ** 2), SUMX2MY2: pasangan((x, y) => x * x - y * y), SUMX2PY2: pasangan((x, y) => x * x + y * y),
  MMULT: { min: 2, maks: 2, param: 'a', f: ([a, b]: [Larik, Larik]) => { if (a[0]!.length !== b.length) return galat('#VALUE!', 'Jumlah kolom matriks pertama harus sama dengan jumlah baris matriks kedua.'); if ([a, b].some((m) => m.some((r) => r.some((v) => typeof v !== 'number')))) return a.flat().concat(b.flat()).find(apakahGalat) ?? galat('#VALUE!', 'MMULT hanya menerima angka.'); if (a.length * b[0]!.length * b.length > 5_000_000) return NUM('Matriks terlalu besar.'); return a.map((r) => b[0]!.map((_, k) => jumlah(r.map((x, i) => (x as number) * (b[i]![k] as number))))); } },
  BASE: angkaF(2, 3, (x, d, p = 0) => { d = Math.trunc(d!); x = Math.trunc(x!); return x < 0 || x >= 2 ** 53 || d < 2 || d > 36 || p < 0 || p > 255 ? NUM() : x.toString(d).toUpperCase().padStart(Math.trunc(p), '0'); }),
  DECIMAL: { min: 2, maks: 2, param: 's', f: ([t, d]: Nilai[]) => { const r = keAngka(d!); if (apakahGalat(r)) return r; const b = Math.trunc(r); if (b < 2 || b > 36) return NUM(); let n = 0; for (const h of keTeks(t!).trim().toUpperCase()) { const x = /[0-9]/.test(h) ? Number(h) : /[A-Z]/.test(h) ? h.charCodeAt(0) - 55 : 99; if (x >= b) return NUM(`“${h}” bukan digit basis ${b}.`); n = n * b + x; } return n; } },
  ROMAN: { min: 1, maks: 2, param: 's', f: ([v, g]: (Nilai | undefined)[]) => { const n = keAngka(v!), m = opsi(g === true ? 0 : g, 0); if (apakahGalat(n)) return n; if (apakahGalat(m)) return m; if (m !== 0) return galat('#VALUE!', 'Simulasi hanya mendukung ROMAN bentuk klasik (0).'); let x = Math.trunc(n), o = ''; if (x < 0 || x > 3999) return galat('#VALUE!', 'ROMAN menerima 0 sampai 3999.'); for (const [a, h] of ROMAWI) while (x >= a) { o += h; x -= a; } return o; } },
  ARABIC: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const t = keTeks(v).trim().toUpperCase(); const m = /^(-?)([MDCLXVI]*)$/.exec(t); if (!m) return galat('#VALUE!', 'Teks itu bukan angka Romawi.'); const w: Record<string, number> = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 }; let n = 0; const h = [...m[2]!].map((x) => w[x]!); h.forEach((x, i) => { n += x < (h[i + 1] ?? 0) ? -x : x; }); return m[1] ? -n : n; } },
  SUBTOTAL: { min: 2, maks: N, param: 'sr', pekaFilter: true, f: ([no, ...r]: [Nilai, ...Hasil[]], c) => {
    const x = keAngka(no); if (apakahGalat(x)) return x; const n = Math.trunc(x) > 100 ? Math.trunc(x) - 100 : Math.trunc(x);
    if (n < 1 || n > 11) return galat('#VALUE!', 'Nomor SUBTOTAL adalah 1–11 atau 101–111.');
    if (r.some((h) => !(h instanceof Rujukan))) return galat('#VALUE!', 'SUBTOTAL hanya menerima rentang sel.');
    return ringkas(n, r.flatMap((h) => isiTampak(h, c, { sembunyi: true, bersarang: true, galat: false })));
  } },
  AGGREGATE: { min: 3, maks: N, param: 'ssr', pekaFilter: true, f: ([no, op, ...r]: [Nilai, Nilai, ...Hasil[]], c) => {
    const x = keAngka(no), y = keAngka(op); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; const n = Math.trunc(x), o = Math.trunc(y);
    if (n < 1 || n > 19 || o < 0 || o > 7) return galat('#VALUE!', 'AGGREGATE memakai nomor fungsi 1–19 dan pilihan 0–7.');
    const lewati = { sembunyi: [1, 3, 5, 7].includes(o), bersarang: o < 4, galat: [2, 3, 6, 7].includes(o) };
    if (n <= 13) return r.some((h) => !(h instanceof Rujukan)) ? galat('#VALUE!', 'Nomor 1–13 hanya menerima rentang sel.') : ringkas(n, r.flatMap((h) => isiTampak(h, c, lewati)));
    if (r.length !== 2) return galat('#VALUE!', 'Nomor 14–19 butuh angka urutan (k) di bagian terakhir.');
    const d = angkaDari(isiTampak(r[0]!, c, lewati)), k = keAngka(c.tunggal(r[1]!)); if (apakahGalat(d)) return d; if (apakahGalat(k)) return k;
    d.sort((a, b) => a - b); const i = Math.trunc(k);
    if (n === 14 || n === 15) return i < 1 || i > d.length ? NUM('Urutan yang diminta melebihi jumlah angka.') : n === 14 ? d[d.length - i]! : d[i - 1]!;
    return persentil(d, n === 17 || n === 19 ? i / 4 : k, n === 18 || n === 19);
  } },
});
