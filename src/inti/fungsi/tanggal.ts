/** Selisih tanggal, hari kerja bebas, nomor minggu, dan jam. */
import { apakahGalat, dariSerial, galat, keAngka, keTeks, serialDari, type Galat, type Nilai } from '../nilai';
import { bacaTanggal } from '../masukan';
import { akhirBulan, angkaF, libur, opsi, tgl } from './bantu';
import { daftarkan, type DefFungsi, type Hasil } from './daftar';

type Ops = Nilai | undefined;
type Tgl = ReturnType<typeof dariSerial>;
const NUM = (s = ''): Galat => galat('#NUM!', s);
/** Dua tanggal utuh (bagian jam dibuang). */
const duaTanggal = (min: number, maks: number, f: (a: number, z: number, lain: Ops) => Nilai): DefFungsi => ({ min, maks, param: 's', f: ([a, z, l]: [Nilai, Nilai, Ops]) => { const x = tgl(a), y = tgl(z); return apakahGalat(x) ? x : apakahGalat(y) ? y : f(Math.floor(x), Math.floor(y), l); } });
const bulanPenuh = (a: Tgl, z: Tgl): number => (z.tahun - a.tahun) * 12 + z.bulan - a.bulan - (z.hari < a.hari ? 1 : 0);
const kabisat = (t: number): boolean => (t % 4 === 0 && t % 100 !== 0) || t % 400 === 0;
function hari360(a: Tgl, z: Tgl, eropa: boolean): number {
  let d1 = a.hari, d2 = z.hari, b2 = z.bulan, t2 = z.tahun;
  if (eropa) { d1 = Math.min(d1, 30); d2 = Math.min(d2, 30); } else { if (d1 === akhirBulan(a.tahun, a.bulan)) d1 = 30; if (d2 === akhirBulan(t2, b2)) { if (d1 < 30) { d2 = 1; b2++; if (b2 > 12) { b2 = 1; t2++; } } else d2 = 30; } }
  return (t2 - a.tahun) * 360 + (b2 - a.bulan) * 30 + d2 - d1;
}
/** 30/360 AS (NASD) untuk YEARFRAC. */
function nasd(a: Tgl, z: Tgl): number {
  let d1 = a.hari, d2 = z.hari; const feb = (t: Tgl): boolean => t.bulan === 2 && t.hari === akhirBulan(t.tahun, 2);
  if (feb(a) && feb(z)) d2 = 30; if (feb(a)) d1 = 30; if (d2 === 31 && d1 >= 30) d2 = 30; if (d1 === 31) d1 = 30;
  return (z.tahun - a.tahun) * 360 + (z.bulan - a.bulan) * 30 + d2 - d1;
}
function panjangTahun(a: Tgl, z: Tgl): number {
  const setahun = a.tahun === z.tahun || (z.tahun === a.tahun + 1 && (z.bulan < a.bulan || (z.bulan === a.bulan && z.hari <= a.hari)));
  if (!setahun) { let n = 0; for (let t = a.tahun; t <= z.tahun; t++) n += kabisat(t) ? 366 : 365; return n / (z.tahun - a.tahun + 1); }
  if (a.tahun === z.tahun) return kabisat(a.tahun) ? 366 : 365;
  const s = serialDari(a.tahun, a.bulan, a.hari), e = serialDari(z.tahun, z.bulan, z.hari); for (const t of [a.tahun, z.tahun]) if (kabisat(t)) { const f = serialDari(t, 2, 29); if (f >= s && f <= e) return 366; } return 365;
}
/** Himpunan hari libur mingguan: 0 = Senin … 6 = Minggu. */
function pekan(v: Ops): Set<number> | Galat {
  if (v === undefined || v === null) return new Set([5, 6]);
  if (typeof v === 'string') return /^[01]{7}$/.test(v) ? new Set([...v].flatMap((x, i) => (x === '1' ? [i] : []))) : galat('#VALUE!', 'Pola akhir pekan berisi 7 angka 0/1, dimulai dari Senin.');
  const n = keAngka(v); if (apakahGalat(n)) return n; const x = Math.trunc(n);
  if (x >= 1 && x <= 7) return new Set([(x + 4) % 7, (x + 5) % 7]); if (x >= 11 && x <= 17) return new Set([(x - 11 + 6) % 7]); return NUM('Kode akhir pekan 1–7 atau 11–17.');
}
const hariKe = (s: number): number => ((s - 2) % 7 + 7) % 7;
const isoMinggu = (s: number): number => { const kamis = s - hariKe(s) + 3, t = dariSerial(kamis).tahun; return 1 + Math.floor((kamis - serialDari(t, 1, 1)) / 7); };
/** Pecahan hari dari teks jam, mis. "13:45" atau "1:45 PM". */
export function bacaJam(t: string): number | null { const m = /^(\d{1,4}):(\d{1,2})(?::(\d{1,2}))?\s*(am|pm)?$/i.exec(t.trim()); if (!m) return null; let j = Number(m[1]); const mn = Number(m[2]), d = Number(m[3] ?? 0); if (mn > 59 || d > 59 || (m[4] && (j < 1 || j > 12))) return null; if (m[4]) j = (j % 12) + (/pm/i.test(m[4]) ? 12 : 0); return (j * 3600 + mn * 60 + d) / 86400; }
const pecahWaktu = (v: Nilai): number | Galat => { if (typeof v !== 'string') return tgl(v); const j = bacaJam(v); if (j !== null) return j % 1; const [a, ...b] = v.trim().split(' '); const h = bacaTanggal(a!), w = b.length ? bacaJam(b.join(' ')) : 0; return h !== null && w !== null ? h + w : tgl(v); };
const waktuF = (f: (d: Tgl) => number): DefFungsi => ({ min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const n = pecahWaktu(v); return apakahGalat(n) ? n : f(dariSerial(n)); } });

daftarkan({
  DATEDIF: { min: 3, maks: 3, param: 's', f: ([p, q, u]: Nilai[]) => {
    const x = tgl(p!), y = tgl(q!); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; const s = Math.floor(x), e = Math.floor(y); if (s > e) return NUM('Tanggal awal harus lebih dulu daripada tanggal akhir.');
    const a = dariSerial(s), z = dariSerial(e);
    switch (keTeks(u!).toUpperCase()) {
      case 'D': return e - s; case 'M': return bulanPenuh(a, z); case 'Y': return Math.floor(bulanPenuh(a, z) / 12); case 'YM': return bulanPenuh(a, z) % 12;
      case 'MD': return z.hari >= a.hari ? z.hari - a.hari : e - serialDari(z.tahun, z.bulan - 1, a.hari);
      case 'YD': { const t = z.bulan > a.bulan || (z.bulan === a.bulan && z.hari >= a.hari) ? z.tahun : z.tahun - 1; return e - serialDari(t, a.bulan, a.hari); }
      default: return NUM('Satuan DATEDIF: "Y", "M", "D", "YM", "MD", atau "YD".');
    }
  } },
  DAYS: duaTanggal(2, 2, (akhir, awal) => akhir - awal), DAYS360: duaTanggal(2, 3, (a, z, m) => hari360(dariSerial(a), dariSerial(z), m === true || (typeof m === 'number' && m !== 0))),
  YEARFRAC: duaTanggal(2, 3, (a, z, m) => { const b = opsi(m, 0); if (apakahGalat(b)) return b; const s = Math.min(a, z), e = Math.max(a, z), x = dariSerial(s), y = dariSerial(e); switch (Math.trunc(b)) { case 0: return nasd(x, y) / 360; case 1: return s === e ? 0 : (e - s) / panjangTahun(x, y); case 2: return (e - s) / 360; case 3: return (e - s) / 365; case 4: return hari360(x, y, true) / 360; default: return NUM('Basis YEARFRAC 0 sampai 4.'); } }),
  WEEKNUM: { min: 1, maks: 2, param: 's', f: ([v, t]: [Nilai, Ops]) => { const n = tgl(v), m = opsi(t, 1); if (apakahGalat(n)) return n; if (apakahGalat(m)) return m; const s = Math.floor(n), x = Math.trunc(m); if (x === 21) return isoMinggu(s); const mulai = x === 1 || x === 17 ? 6 : x === 2 || x === 11 ? 0 : x >= 12 && x <= 16 ? x - 11 : -1; if (mulai < 0) return NUM('Jenis minggu 1, 2, 11–17, atau 21.'); const satu = serialDari(dariSerial(s).tahun, 1, 1); return Math.floor((s - satu + ((hariKe(satu) - mulai + 7) % 7)) / 7) + 1; } },
  ISOWEEKNUM: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const n = tgl(v); return apakahGalat(n) ? n : isoMinggu(Math.floor(n)); } },
  'NETWORKDAYS.INTL': { min: 2, maks: 4, param: 'sssr', f: ([a, z, w, l]: [Nilai, Nilai, Ops, Hasil | undefined], c) => { const x = tgl(a), y = tgl(z), p = pekan(w), h = libur(l ?? undefined, c); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y; if (apakahGalat(p)) return p; if (apakahGalat(h)) return h; const s = Math.floor(Math.min(x, y)), e = Math.floor(Math.max(x, y)); if (e - s > 200000) return NUM(); let n = 0; for (let i = s; i <= e; i++) if (!p.has(hariKe(i)) && !h.has(i)) n++; return x <= y ? n : -n || 0; } },
  'WORKDAY.INTL': { min: 2, maks: 4, param: 'sssr', f: ([a, n, w, l]: [Nilai, Nilai, Ops, Hasil | undefined], c) => { const x = tgl(a), m = keAngka(n), p = pekan(w), h = libur(l ?? undefined, c); if (apakahGalat(x)) return x; if (apakahGalat(m)) return m; if (apakahGalat(p)) return p; if (apakahGalat(h)) return h; if (p.size === 7) return galat('#VALUE!', 'Minimal satu hari dalam seminggu harus hari kerja.'); if (Math.abs(m) > 100000) return NUM(); let s = Math.floor(x), sisa = Math.abs(Math.trunc(m)); const d = Math.sign(m); while (sisa > 0) { s += d; if (s < 0) return NUM(); if (!p.has(hariKe(s)) && !h.has(s)) sisa--; } return s; } },
  TIME: angkaF(3, 3, (j, m, d) => { const s = Math.trunc(j!) * 3600 + Math.trunc(m!) * 60 + Math.trunc(d!); return s < 0 ? NUM('Waktu tidak boleh negatif.') : (s % 86400) / 86400; }),
  HOUR: waktuF((d) => d.jam), MINUTE: waktuF((d) => d.menit), SECOND: waktuF((d) => d.detik),
  DATEVALUE: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => (typeof v === 'string' ? bacaTanggal(v.trim().split(/\s+(?=\d{1,2}:)/)[0]!) : null) ?? galat('#VALUE!', 'DATEVALUE menerima teks tanggal, misalnya "31/01/2026" atau "2026-01-31".') },
  TIMEVALUE: { min: 1, maks: 1, param: 's', f: ([v]: [Nilai]) => { const j = typeof v === 'string' ? bacaJam(v.trim().replace(/^\S*[/-]\S*\s+/, '')) : null; return j === null ? galat('#VALUE!', 'TIMEVALUE menerima teks jam, misalnya "13:45".') : j % 1; } },
});
