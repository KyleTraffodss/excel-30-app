/** Alat bersama penilai: alamat berlembar, perbandingan bertipe, dan sidik rumus. Tidak pernah mengubah sesi yang diterima. */
import { alamat, didalam, kutipLembar, MAKS_BARIS, MAKS_KOLOM, namaArea, pecahLembar, wajibArea, type Area } from '@/inti/alamat';
import { barisDari, kolomDari, kunciSel, type LembarKerja, type Mesin, type Sel } from '@/inti/mesin';
import { tampil } from '@/inti/format';
import { INDONESIA, pecahToken, type Regional } from '@/inti/leksikal';
import { apakahGalat, keTeks, type Nilai } from '@/inti/nilai';
import { telusuri, urai, type Simpul } from '@/inti/pengurai';
import { hitungBarisSembunyi } from '@/inti/saring';
import { Sesi } from '@/inti/sesi';
import type { Acuan } from '@/kontrak/konten';

export interface Tempat { l: LembarKerja; a: Area }
export type Skalar = string | number | boolean | null;

/** Lembar bawaan = lembar aktif pada buku AWAL, walau pelajar sudah pindah lembar atau mengganti namanya. */
export interface Utama { nama: string; ke: number }
export function cariLembar(s: Sesi, nama: string | null, u: Utama): LembarKerja | null {
  return s.mesin.cariLembar(nama ?? u.nama) ?? (nama === null || nama === u.nama ? s.mesin.lembar[u.ke] ?? s.mesin.lembar[0] ?? null : null);
}
export function tempat(s: Sesi, di: string, u: Utama): Tempat | null {
  const p = pecahLembar(di), l = cariLembar(s, p.lembar, u); return l ? { l, a: jepit(wajibArea(p.alamat), l) } : null;
}
/** Kolom/baris penuh dipotong ke area terpakai agar bisa ditelusuri. */
export function jepit(a: Area, l: LembarKerja): Area {
  const penuhB = a.b2 === MAKS_BARIS - 1, penuhK = a.k2 === MAKS_KOLOM - 1; if (!penuhB && !penuhK) return a;
  return { ...a, b2: penuhB ? Math.max(a.b1, l.maksB) : a.b2, k2: penuhK ? Math.max(a.k1, l.maksK) : a.k2 };
}
export const titik = (a: Area): { b: number; k: number }[] => { const o: { b: number; k: number }[] = []; for (let b = a.b1; b <= a.b2; b++) for (let k = a.k1; k <= a.k2; k++) o.push({ b, k }); return o; };
export const sebut = (l: LembarKerja, a: Area | { b: number; k: number }): string => `${kutipLembar(l.nama)}!${'b' in a ? alamat(a.b, a.k) : namaArea(a)}`;
export const selDi = (l: LembarKerja, b: number, k: number): Sel | undefined => l.sel.get(kunciSel(b, k));
/** Rumus di sel, termasuk bila sel merupakan bagian tumpahan. */
export function rumusDi(l: LembarKerja, b: number, k: number): { f: string; b: number; k: number; tumpah: boolean } | null {
  const s = selDi(l, b, k); if (s?.f !== undefined) return { f: s.f, b, k, tumpah: false };
  if (s && s.v !== null) return null;
  const j = l.tumpah.get(kunciSel(b, k)); if (j === undefined) return null;
  const x = l.sel.get(j); return x?.f === undefined ? null : { f: x.f, b: barisDari(j), k: kolomDari(j), tumpah: true };
}
export type JenisIsi = 'kosong' | 'tetap' | 'rumus';
export const jenisIsi = (l: LembarKerja, b: number, k: number): JenisIsi => (rumusDi(l, b, k) ? 'rumus' : l.nilai(b, k) === null ? 'kosong' : 'tetap');

export const keAcuan = (v: Nilai): Acuan => (apakahGalat(v) ? { galat: v.kode } : v);
export interface OpsiSama { toleransi?: number | undefined; longgar?: boolean | undefined }
/** Kosong, '', 0, FALSE, dan teks angka semuanya berbeda. */
export function sama(v: Nilai, h: Acuan, o: OpsiSama = {}): boolean {
  if (h === null) return v === null;
  if (typeof h === 'object') return apakahGalat(v) && v.kode === h.galat;
  if (typeof h === 'number') return typeof v === 'number' && Math.abs(v - h) <= (o.toleransi ?? Math.max(1e-9, Math.abs(h) * 1e-12));
  if (typeof h === 'string') return typeof v === 'string' && (o.longgar ? v.toLowerCase() === h.toLowerCase() : v === h);
  return v === h;
}
/** Bentangkan `harap` (skalar, daftar, matriks) ke ukuran area. */
export function bentang(h: Acuan | Acuan[] | Acuan[][], a: Area): Acuan[][] {
  const B = a.b2 - a.b1 + 1, K = a.k2 - a.k1 + 1; const buat = (f: (b: number, k: number) => Acuan | undefined): Acuan[][] => Array.from({ length: B }, (_, b) => Array.from({ length: K }, (_, k) => f(b, k) ?? null));
  if (!Array.isArray(h)) return buat(() => h);
  if (Array.isArray(h[0])) return buat((b, k) => (h as Acuan[][])[b]?.[k]);
  const d = h as Acuan[]; return K === 1 ? buat((b) => d[b]) : B === 1 ? buat((_, k) => d[k]) : buat((b, k) => d[b * K + k]);
}
/** Area diperluas bila `harap` lebih besar daripada alamat yang ditulis (mis. jangkar tumpahan). */
export function areaHarap(a: Area, h: Acuan | Acuan[] | Acuan[][] | undefined): Area {
  if (!Array.isArray(h) || a.b1 !== a.b2 || a.k1 !== a.k2) return a;
  return Array.isArray(h[0]) ? { ...a, b2: a.b1 + h.length - 1, k2: a.k1 + (h[0] as Acuan[]).length - 1 } : { ...a, b2: a.b1 + h.length - 1 };
}
export const bacaArea = (l: LembarKerja, a: Area): Acuan[][] => { const o: Acuan[][] = []; for (let b = a.b1; b <= a.b2; b++) { const r: Acuan[] = []; for (let k = a.k1; k <= a.k2; k++) r.push(keAcuan(l.nilai(b, k))); o.push(r); } return o; };

// ---------- salinan & perubahan terisolasi ----------
export function hitungUlang(s: Sesi): void { s.mesin.hitung(); for (const l of s.mesin.lembar) if (l.meta.filter) l.meta = { ...l.meta, barisSembunyi: hitungBarisSembunyi(l) }; }
/** Isi satu sel dengan nilai bertipe persis di salinan. Lewat aksi biasa dahulu agar tabel ikut meluas. */
export function pasangNilai(s: Sesi, l: LembarKerja, b: number, k: number, v: Skalar): void {
  const di = alamat(b, k);
  if (typeof v === 'string' && v.startsWith('=')) { s.tulis(l, b, k, { f: v }); hitungUlang(s); return; }
  const h = v === null ? s.jalankan({ t: 'hapusIsi', di, lembar: l.nama }) : s.jalankan({ t: 'isi', di, lembar: l.nama, ketik: typeof v === 'string' ? `'${v}` : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v) });
  const kini = selDi(l, b, k); if (h.ok && kini?.f === undefined && (kini?.v ?? null) === v) return;
  s.tulis(l, b, k, { v }); hitungUlang(s);
}
export function ubahSalinan(s: Sesi, ubah: Record<string, Skalar>, u: Utama, segarkan = false): Sesi {
  const c = s.salinan();
  for (const [di, v] of Object.entries(ubah)) { const t = tempat(c, di, u); if (t) for (const p of titik(t.a)) pasangNilai(c, t.l, p.b, p.k, v); }
  if (segarkan) c.jalankan({ t: 'segarkan' });
  return c;
}

// ---------- pembacaan rumus ----------
export function uraiAman(f: string): Simpul | null { try { return urai(f); } catch { return null; } }
/** Pola relatif rumus: sama persis bila satu rumus disalin ke bawah/samping. */
export function polaRumus(f: string, b: number, k: number): string {
  const s = (v: number | null, abs: boolean, d: number): string => (v === null ? '_' : abs ? `$${v}` : `[${v - d}]`);
  return pecahToken(f).filter((t) => t.jenis !== 'spasi').map((t) => { if (!t.ref) return t.jenis === 'teks' ? t.teks : t.teks.toUpperCase(); const r = t.ref; return `${r.lembar === null ? '' : `${r.lembar.toUpperCase()}!`}R${s(r.b1, r.absB1, b)}C${s(r.k1, r.absK1, k)}${r.rentang ? `:R${s(r.b2, r.absB2, b)}C${s(r.k2, r.absK2, k)}` : ''}`; }).join('');
}
export interface Rujuk { l: LembarKerja; a: Area; /** simpul asal bila referensi sel biasa */ s?: Extract<Simpul, { j: 'ref' }> }
function areaSimpul(m: Mesin, l: LembarKerja, b: number, k: number, s: Simpul, keluar: Rujuk[]): void {
  if (s.j === 'ref') { const r = m.keArea(s.r, l); if (r) keluar.push({ l: r.lembar, a: jepit(r.area, r.lembar), s }); return; }
  if (s.j === 'nama') { const f = m.nama.get(s.nama.toLowerCase()); const n = f && uraiAman(f); if (n) telusuri(n, (x) => { if (x.j === 'ref') areaSimpul(m, l, b, k, x, keluar); }); return; }
  if (s.j === 'tabel') {
    const t = s.tabel ? m.cariTabel(s.tabel) : ((): { lembar: LembarKerja; tabel: { area: string; total?: boolean } } | undefined => { const x = l.meta.tabel.find((y) => didalam(wajibArea(y.area), b, k)); return x && { lembar: l, tabel: x }; })(); if (!t) return;
    const r = wajibArea(t.tabel.area); let { k1, k2 } = r; const cari = (n: string): number => { for (let j = r.k1; j <= r.k2; j++) if (keTeks(t.lembar.nilai(r.b1, j)).trim().toLowerCase() === n.toLowerCase()) return j; return -1; };
    if (s.kolom) { const x = cari(s.kolom[0]), y = cari(s.kolom[1]); if (x < 0 || y < 0) return; k1 = Math.min(x, y); k2 = Math.max(x, y); }
    const akhir = t.tabel.total ? r.b2 - 1 : r.b2;
    const brs: [number, number] = s.bagian === 'kepala' ? [r.b1, r.b1] : s.bagian === 'total' ? [r.b2, r.b2] : s.bagian === 'semua' ? [r.b1, r.b2] : s.bagian === 'barisIni' ? [b, b] : [r.b1 + 1, akhir];
    keluar.push({ l: t.lembar, a: { b1: brs[0], b2: brs[1], k1, k2 } });
  }
}
/** Area yang dirujuk langsung oleh sebuah simpul. */
export function rujukanSimpul(m: Mesin, l: LembarKerja, b: number, k: number, s: Simpul): Rujuk[] {
  const o: Rujuk[] = []; telusuri(s, (x) => {
    if (x.j === 'tumpah' && x.a.j === 'ref') { const r = m.keArea(x.a.r, l), t = r && r.lembar.areaTumpah.get(kunciSel(r.area.b1, r.area.k1)); if (r && t) o.push({ l: r.lembar, a: t }); }
    areaSimpul(m, l, b, k, x, o);
  }); return o;
}
export interface Jangkauan { rujuk: Rujuk[]; fungsi: Set<string> }
/** Semua area dan fungsi yang dipakai rumus, menembus sel bantuan yang ditulis pelajar (`bantuan`). */
export function jangkauan(s: Sesi, l: LembarKerja, b: number, k: number, bantuan: (l: LembarKerja, b: number, k: number) => boolean): Jangkauan {
  const rujuk: Rujuk[] = [], fungsi = new Set<string>(), sudah = new Set<string>();
  const jalan = (l: LembarKerja, b: number, k: number, dalam: number): void => {
    const r = rumusDi(l, b, k); if (!r) return; const n = `${l.id}:${r.b}:${r.k}`; if (sudah.has(n) || dalam > 12) return; sudah.add(n);
    const ast = uraiAman(r.f); if (!ast) return;
    telusuri(ast, (x) => { if (x.j === 'fungsi') fungsi.add(x.nama); });
    for (const x of rujukanSimpul(s.mesin, l, r.b, r.k, ast)) { rujuk.push(x); if ((x.a.b2 - x.a.b1 + 1) * (x.a.k2 - x.a.k1 + 1) <= 2000) for (const p of titik(x.a)) if (rumusDi(x.l, p.b, p.k) && bantuan(x.l, p.b, p.k)) jalan(x.l, p.b, p.k, dalam + 1); }
  };
  jalan(l, b, k, 0); return { rujuk, fungsi };
}
export const tercakup = (l: LembarKerja, b: number, k: number, r: Rujuk[]): boolean => r.some((x) => x.l === l && didalam(x.a, b, k));

// ---------- teks untuk pelajar ----------
export const wilayah = (s: Sesi): Regional => (s.regional.desimal === ',' ? s.regional : INDONESIA);
export function katakan(v: Nilai | Acuan, fmt?: string, r: Regional = INDONESIA): string {
  if (v === null) return 'kosong'; if (typeof v === 'object') return '`' + ('kode' in v ? v.kode : v.galat) + '`';
  if (v === '') return 'teks kosong'; if (typeof v === 'boolean') return `\`${v ? 'TRUE' : 'FALSE'}\``;
  if (typeof v === 'string') return `“${v}”`;
  return tampil(v, fmt || (Number.isInteger(v) && Math.abs(v) >= 1000 && Math.abs(v) < 1e15 ? '#,##0' : ''), r);
}
export const daftar = (x: string[], maks = 3): string => { const u = [...new Set(x)]; const p = u.slice(0, maks).map((s) => `\`${s}\``); return u.length > maks ? `${p.join(', ')}, dan ${u.length - maks} sel lain` : p.length > 1 ? `${p.slice(0, -1).join(', ')} dan ${p.at(-1)}` : p.join(''); };
/** Rapatkan sel-sel berderet menjadi rentang, mis. B5, B6 → B5:B6. */
export function rapatkan(p: { b: number; k: number }[]): string[] {
  const s = [...p].sort((x, y) => x.k - y.k || x.b - y.b), o: Area[] = [];
  for (const { b, k } of s) { const t = o.at(-1); if (t && t.k1 === k && t.b2 === b - 1) t.b2 = b; else if (!(t && t.k1 === k && didalam(t, b, k))) o.push({ b1: b, b2: b, k1: k, k2: k }); }
  return o.map(namaArea);
}
