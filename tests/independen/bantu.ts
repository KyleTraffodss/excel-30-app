import type { Aksi } from '@/inti/aksi';
import { alamat } from '@/inti/alamat';
import { barisDari, kolomDari, type LembarKerja } from '@/inti/mesin';
import type { BukuJSON } from '@/inti/model';
import { keJSON } from '@/inti/nilai';
import { bukuDari, Sesi, type SpekLembar } from '@/inti/sesi';

/** Pengacak deterministik (mulberry32): kegagalan selalu bisa diulang dari benihnya. */
export function acakBerbenih(benih: number): () => number {
  let a = benih >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rapi = (x: unknown): unknown => (Array.isArray(x) ? x.map(rapi) : x !== null && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, rapi(v)])) : x);
/** Keadaan lengkap yang terlihat pengguna: isi, nilai hitung, tumpahan, gaya, meta. Urutan penyisipan diabaikan. */
export function potretSesi(s: Sesi, opsi: { tanpaSembunyi?: boolean } = {}): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  s.mesin.lembar.forEach((l: LembarKerja, i) => {
    for (const [q, x] of l.sel) o[`${i}|${l.nama}|${alamat(barisDari(q), kolomDari(q))}`] = JSON.stringify(rapi({ v: keJSON(Object.is(x.v, -0) ? 0 : x.v), f: x.f, g: x.g }));
    for (const [q, v] of l.nilaiTumpah) o[`${i}|${l.nama}|tumpah ${alamat(barisDari(q), kolomDari(q))}`] = JSON.stringify(keJSON(v));
    const { barisSembunyi, ...m } = l.meta; o[`${i}|${l.nama}|meta`] = JSON.stringify(rapi(opsi.tanpaSembunyi ? m : { ...m, barisSembunyi }));
  });
  o.nama = JSON.stringify(rapi(Object.fromEntries(s.mesin.nama)));
  return o;
}
export function beda(a: Record<string, unknown>, b: Record<string, unknown>): string[] {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).map((k) => `${k}: ${String(a[k])} ≠ ${String(b[k])}`);
}
export const sesi = (sel: SpekLembar, lain: Record<string, SpekLembar> = {}): Sesi => new Sesi(bukuDari({ S: sel, ...lain }));
export const teks = (s: Sesi, a: string, l?: string): string => String(s.nilai(a, l));
/** Muat ulang dari JSON lewat serialisasi nyata. */
export const muatUlang = (s: Sesi): Sesi => new Sesi(JSON.parse(JSON.stringify(s.keBuku())) as BukuJSON, { regional: s.regional, jam: s.mesin.jam });

const HURUF = 'ABCDEFGH';
export interface Pembangkit { r: () => number; buku(): BukuJSON; aksi(s: Sesi): Aksi; rumus(s: Sesi): string }
export function pembangkit(benih: number, opsi: { siklus?: boolean; baris?: number } = {}): Pembangkit {
  const r = acakBerbenih(benih), B = opsi.baris ?? 12;
  const n = (m: number): number => Math.floor(r() * m); const pilih = <T>(x: readonly T[]): T => x[n(x.length)]!;
  const kol = (): string => HURUF[n(HURUF.length)]!; const brs = (): number => 1 + n(B);
  const d = (): string => (r() < 0.2 ? '$' : ''); const ref = (): string => `${d()}${kol()}${d()}${brs()}`;
  const area = (maks = 5): string => { const k = n(HURUF.length), b = n(B), k2 = Math.min(HURUF.length - 1, k + n(3)), b2 = Math.min(B - 1, b + n(maks)); return `${alamat(b, k)}:${alamat(b2, k2)}`; };
  const lbr = (s: Sesi): string => { if (r() < 0.75) return ''; const l = pilih(s.mesin.lembar).nama; return /^[A-Za-z]\w*$/.test(l) && !/^[A-Za-z]{1,3}\d+$/.test(l) ? `${l}!` : `'${l.replace(/'/g, "''")}'!`; };
  const angka = (): number => pilih([0, 1, 2, 5, 10, -3, 0.5, 100, 8000, 1.25, 1e6]);
  const nilai = (): string => pilih<() => string>([() => String(angka()), () => String(n(50)), () => pilih(['Bogor', 'bogor', 'Teh', ' Kopi ', 'x', 'TRUE', '50%', '2026-01-31', "'0012", '', 'a,b;c', '"', 'Rp5'])])();
  const rumus = (s: Sesi): string => {
    const R = (): string => lbr(s) + ref(), A = (m = 5): string => lbr(s) + area(m); const tb = s.mesin.lembar.flatMap((l) => l.meta.tabel);
    const dalam = (t: number): string => { if (t <= 0) return pilih([R, () => String(angka()), () => '"a"'])();
      return pilih<() => string>([R, R, () => `${dalam(t - 1)}${pilih(['+', '-', '*', '/', '&', '=', '<', '>=', '<>'])}${dalam(t - 1)}`, () => `(${dalam(t - 1)})`, () => `-${dalam(t - 1)}`, () => `SUM(${A()},${dalam(t - 1)})`, () => `IF(${dalam(t - 1)}>${angka()},${dalam(t - 1)},${dalam(t - 1)})`, () => `IFERROR(${dalam(t - 1)},${angka()})`, () => `COUNTIF(${A()},${pilih(['">0"', '"B*"', '"bogor"', R()])})`, () => `INDEX(${A()},1,1)`, () => `COUNTA(${kol()}:${kol()})`, () => `SUM(${kol()}${brs()}:INDEX(${area()},1,1))`, () => `ROUND(${dalam(t - 1)},1)`, () => `SUMIF(${A()},">1")`, () => `MAX(${A(3)})`])(); };
    const luar = r();
    if (luar < 0.12) return `=${pilih(['UNIQUE', 'SORT'])}(${A(4)})`; if (luar < 0.17) return `=${A(3)}*2`; if (luar < 0.2) return `=SEQUENCE(${1 + n(4)})`; if (luar < 0.24) return `=SUM(${ref().replace(/\$/g, '')}#)`;
    if (luar < 0.3 && tb.length) { const t = pilih(tb); return `=SUM(${t.nama})`; }
    if (luar < 0.34 && s.mesin.nama.size) return `=${pilih([...s.mesin.nama.keys()])}+1`;
    return `=${dalam(2)}`;
  };
  const gaya = () => pilih([{ tebal: true }, { tebal: false }, { fmt: '#,##0' }, { latar: '#fde68a' }, { batas: { atas: true } }, { fmt: '@' }, { fmt: '' }]);
  return {
    r, rumus,
    buku: () => { const sel = (): SpekLembar => { const o: SpekLembar = {}; for (let i = 0; i < 25; i++) o[alamat(n(B), n(HURUF.length))] = pilih([angka, () => pilih(['Bogor', 'Depok', 'teh']), () => r() > 0.5])(); return o; }; return bukuDari({ S: sel(), 'Data Mentah': sel(), Tiga: sel() }); },
    aksi: (s) => {
      const lembar = pilih(s.mesin.lembar).nama; const l = s.cari(lembar); const huruf = Math.floor(r() * 26);
      const semua: (() => Aksi)[] = [
        () => ({ t: 'isi', di: ref().replace(/\$/g, ''), ketik: nilai() }), () => ({ t: 'isi', di: ref().replace(/\$/g, ''), ketik: nilai() }), () => ({ t: 'isi', di: ref().replace(/\$/g, ''), ketik: rumus(s) }), () => ({ t: 'isi', di: ref().replace(/\$/g, ''), ketik: rumus(s) }), () => ({ t: 'isi', di: ref().replace(/\$/g, ''), ketik: rumus(s) }),
        () => ({ t: 'isiBanyak', di: `${kol()}${brs()}`, baris: [[nilai(), rumus(s)], [nilai(), nilai()]] }), () => ({ t: 'hapusIsi', di: area() }),
        () => ({ t: 'salin', dari: area(3), ke: `${kol()}${brs()}`, ...(r() < 0.4 ? { hanya: pilih(['nilai', 'format', 'rumus'] as const) } : {}), ...(r() < 0.3 ? { lembarTujuan: pilih(s.mesin.lembar).nama } : {}) }),
        () => ({ t: 'potong', dari: area(3), ke: `${kol()}${brs()}`, ...(r() < 0.3 ? { lembarTujuan: pilih(s.mesin.lembar).nama } : {}) }),
        () => { const k = kol(), b = brs(), h = n(3); return { t: 'isiOtomatis', dari: `${k}${b}:${k}${b + h}`, ke: `${k}${b}:${k}${b + h + n(5)}` }; },
        () => ({ t: 'format', di: area(), gaya: gaya() }), () => ({ t: 'hapusFormat', di: area() }), () => ({ t: 'lebarKolom', kolom: kol(), px: n(300) }), () => ({ t: 'tinggiBaris', baris: brs(), px: n(80) }),
        () => ({ t: 'sisipBaris', di: brs(), banyak: 1 + n(2) }), () => ({ t: 'hapusBaris', di: brs(), banyak: 1 + n(2) }), () => ({ t: 'sisipKolom', di: kol() }), () => ({ t: 'hapusKolom', di: kol() }),
        () => ({ t: 'gabung', di: area() }), () => ({ t: 'pisah', di: area() }), () => ({ t: 'beku', di: ref().replace(/\$/g, '') }),
        () => ({ t: 'lembarBaru', nama: pilih(['Baru', "Bang'Udin", '2026', 'A1', 'Q-1', 'É']) + (r() < 0.5 ? String(huruf) : '') }), () => ({ t: 'lembarAktif', nama: lembar }), () => ({ t: 'lembarNama', dari: lembar, nama: pilih(['Kas', "It's", 'Kas Harian', 'B2', '9x']) + String(huruf) }),
        () => (s.mesin.lembar.length > 2 ? { t: 'lembarHapus', nama: lembar } : { t: 'pisah', di: 'A1:B2' }),
        () => ({ t: 'urut', di: area(8), kunci: [{ kolom: kol(), arah: pilih(['naik', 'turun'] as const) }], kepala: r() < 0.5 }),
        () => ({ t: 'filter', di: area(8), syarat: { [kol()]: { jenis: 'daftar', nilai: ['Bogor', '1', ''] } } }), () => ({ t: 'filterReset' }), () => ({ t: 'filterMati' }),
        () => ({ t: 'tabel', di: area(6), nama: `T_${n(4)}` }), () => ({ t: 'tabelTotal', nama: l.meta.tabel[0]?.nama ?? 'T_0', aktif: r() < 0.6 }), () => ({ t: 'tabelLepas', nama: l.meta.tabel[0]?.nama ?? 'T_0' }),
        () => ({ t: 'validasi', aturan: { di: area(), jenis: 'bulat', op: 'antara', a: '0', b: '100' } }), () => ({ t: 'hapusValidasi', di: area() }), () => ({ t: 'formatBersyarat', aturan: { di: area(), aturan: { jenis: 'rumus', rumus: `=${ref()}>1` }, gaya: { latar: '#fee' } } }), () => ({ t: 'hapusFormatBersyarat', di: area() }),
        () => ({ t: 'namai', nama: pilih(['Pajak', 'Omzet']), rumus: `=${lbr(s)}$${kol()}$${brs()}` }), () => ({ t: 'cariGanti', cari: pilih(['o', 'Bogor', 'x']), ganti: pilih(['', 'Z']) }),
        () => ({ t: 'grafik', grafik: { id: `g${n(3)}`, jenis: 'kolom', judul: 'x', kategori: area(), seri: [{ nama: 'a', nilai: `${lbr(s)}${area()}` }], di: 'J2' } }), () => ({ t: 'grafikHapus', id: `g${n(3)}` }),
      ];
      return { ...pilih(semua)(), lembar } as Aksi;
    },
  };
}
