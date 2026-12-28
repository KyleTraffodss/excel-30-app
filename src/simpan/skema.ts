import type { BukuJSON } from '@/inti/model';
import type { IdKompetensi } from '@/kontrak/konten';
import type { Pekerjaan, Pengaturan, Percobaan, PosisiBelajar, Profil } from '@/kontrak/progres';

/** Versi skema data, dipakai bersama oleh IndexedDB dan berkas cadangan. */
export const VERSI_SKEMA = 2;
export const FORMAT_CADANGAN = 'excel30-cadangan';
/** Batas ini jauh di atas pemakaian wajar; gunanya menolak berkas yang bisa membuat browser macet. */
export const BATAS = { teksCadangan: 120_000_000, pekerjaan: 5_000, percobaan: 200_000, lembar: 200, selPerBuku: 1_000_000, teksSel: 32_767, rumus: 8_192, kedalaman: 40 } as const;

export class DataTidakSah extends Error { constructor(p: string) { super(p); this.name = 'DataTidakSah'; } }
const tolak = (p: string): never => { throw new DataTidakSah(p); };
type Obj = Record<string, unknown>;
const obj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const angka = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const teks = (v: unknown, maks = 200): v is string => typeof v === 'string' && v.length <= maks;
const cacah = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
export const hariSah = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
};

export const PENGATURAN_AWAL: Pengaturan = { tema: 'sistem', regional: 'id', tujuan: null, gerakRingan: false, gamifikasi: true, fokus: false, ukuranTeks: 100 };
export const profilAwal = (kini: number): Profil => ({ nama: '', dibuat: kini, pengaturan: { ...PENGATURAN_AWAL }, posisi: null, mulaiBelajar: null });

const KOMPETENSI_SAH: Record<IdKompetensi, true> = {
  navigasi: true, masukan: true, 'tipe-data': true, format: true, aritmetika: true, agregat: true, referensi: true, logika: true, 'logika-majemuk': true, 'agregat-bersyarat': true, audit: true, teks: true, pembersihan: true,
  tanggal: true, lookup: true, 'lookup-lanjut': true, 'model-laporan': true, 'tabel-data': true, validasi: true, 'larik-dinamis': true, pivot: true, visual: true, impor: true, komunikasi: true,
};
const KONTEKS: readonly string[] = ['pelajaran', 'latihan', 'ulasan', 'proyek', 'simulasi', 'kuis'] satisfies Percobaan['konteks'][];

/** Kunci berbahaya ditolak di kedalaman mana pun, sebelum data dibaca lebih jauh. */
export function tolakKunciBerbahaya(v: unknown, dalam = 0): void {
  if (typeof v !== 'object' || v === null) return;
  if (dalam > BATAS.kedalaman) tolak('Susunan data terlalu bertingkat.');
  if (Array.isArray(v)) { for (const x of v) tolakKunciBerbahaya(x, dalam + 1); return; }
  for (const k of Object.keys(v)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') tolak(`Berkas memuat nama bagian terlarang “${k}”.`);
    tolakKunciBerbahaya((v as Obj)[k], dalam + 1);
  }
}

// ---------- profil ----------
export function periksaPengaturan(v: unknown): Pengaturan {
  if (!obj(v)) return tolak('Pengaturan tidak terbaca.');
  const pilih = <T,>(x: unknown, boleh: readonly T[], nama: string): T => (boleh.includes(x as T) ? (x as T) : tolak(`Pengaturan “${nama}” tidak dikenal.`));
  const ya = (x: unknown, n: string): boolean => (typeof x === 'boolean' ? x : tolak(`Pengaturan “${n}” tidak dikenal.`));
  return {
    tema: pilih(v.tema, ['terang', 'gelap', 'sistem'] as const, 'tema'), regional: pilih(v.regional, ['id', 'en'] as const, 'regional'),
    tujuan: pilih(v.tujuan, ['sekolah', 'admin', 'usaha', 'analisis', null] as const, 'tujuan'), gerakRingan: ya(v.gerakRingan, 'gerakRingan'), gamifikasi: ya(v.gamifikasi, 'gamifikasi'), fokus: ya(v.fokus, 'fokus'),
    ukuranTeks: pilih(v.ukuranTeks, [100, 112, 125] as const, 'ukuranTeks'),
  };
}
function periksaPosisi(v: unknown): PosisiBelajar | null {
  if (v === null) return null;
  if (!obj(v) || !cacah(v.hari) || v.hari < 1 || v.hari > 60 || !teks(v.pelajaran, 80) || !teks(v.tahap, 40) || !angka(v.diubah)) return tolak('Posisi belajar tidak terbaca.');
  return { hari: v.hari, pelajaran: v.pelajaran, tahap: v.tahap, diubah: v.diubah };
}
export function periksaProfil(v: unknown): Profil {
  if (!obj(v) || !teks(v.nama, 120) || !angka(v.dibuat)) return tolak('Profil tidak terbaca.');
  if (v.mulaiBelajar !== null && !hariSah(v.mulaiBelajar)) tolak('Tanggal mulai belajar tidak sah.');
  return { nama: v.nama, dibuat: v.dibuat, pengaturan: periksaPengaturan(v.pengaturan), posisi: periksaPosisi(v.posisi), mulaiBelajar: v.mulaiBelajar as string | null };
}
/** Dipakai saat membaca dari browser sendiri: bagian yang rusak kembali ke bawaan, sisanya dipertahankan. */
export function rapikanProfil(v: unknown, kini: number): Profil {
  const a = profilAwal(kini);
  if (!obj(v)) return a;
  const coba = <T,>(f: () => T, ganti: T): T => { try { return f(); } catch { return ganti; } };
  return {
    nama: teks(v.nama, 120) ? v.nama : '', dibuat: angka(v.dibuat) ? v.dibuat : kini, posisi: coba(() => periksaPosisi(v.posisi ?? null), null), mulaiBelajar: hariSah(v.mulaiBelajar) ? v.mulaiBelajar : null,
    pengaturan: coba(() => periksaPengaturan({ ...PENGATURAN_AWAL, ...(obj(v.pengaturan) ? v.pengaturan : {}) }), a.pengaturan),
  };
}

// ---------- percobaan ----------
export function periksaPercobaan(v: unknown): Percobaan {
  if (!obj(v)) return tolak('Catatan latihan tidak terbaca.');
  if (!teks(v.id) || !v.id || !teks(v.tugas) || !v.tugas) return tolak('Catatan latihan tanpa ID.');
  const di = ` pada catatan “${v.id.slice(0, 40)}”`;
  if (typeof v.kompetensi !== 'string' || !Object.hasOwn(KOMPETENSI_SAH, v.kompetensi)) tolak(`Kompetensi tidak dikenal${di}.`);
  if (typeof v.konteks !== 'string' || !KONTEKS.includes(v.konteks)) tolak(`Jenis kegiatan tidak dikenal${di}.`);
  if (!hariSah(v.hariLokal)) tolak(`Tanggal tidak sah${di}.`);
  if (!cacah(v.versiTugas) || !(v.varian === null || cacah(v.varian)) || !angka(v.mulai) || !angka(v.selesai) || !cacah(v.hint) || v.hint > 5 || !cacah(v.cobaan) || !angka(v.aktifMs) || v.aktifMs < 0 || typeof v.lulus !== 'boolean') tolak(`Angka tidak sah${di}.`);
  if (!Array.isArray(v.keliru) || v.keliru.length > 500 || !v.keliru.every((x) => teks(x, 40))) tolak(`Daftar kekeliruan tidak sah${di}.`);
  const p = v as unknown as Percobaan;
  return { id: p.id, tugas: p.tugas, versiTugas: p.versiTugas, varian: p.varian, kompetensi: p.kompetensi, konteks: p.konteks, mulai: p.mulai, selesai: p.selesai, hariLokal: p.hariLokal, lulus: p.lulus, hint: p.hint, cobaan: p.cobaan, keliru: [...p.keliru], aktifMs: p.aktifMs };
}
/** Bulatkan angka yang janggal (jam mundur, NaN) supaya catatan selalu bisa dicadangkan dan dipulihkan. */
export function rapikanPercobaan(p: Percobaan): Percobaan {
  const n = (x: number, maks = Number.MAX_SAFE_INTEGER): number => (Number.isFinite(x) ? Math.min(maks, Math.max(0, Math.round(x))) : 0);
  return periksaPercobaan({ ...p, varian: p.varian ?? null, versiTugas: n(p.versiTugas), hint: n(p.hint, 5), cobaan: n(p.cobaan), mulai: n(p.mulai), selesai: n(p.selesai), aktifMs: n(p.aktifMs, 86_400_000), keliru: p.keliru.slice(-500) });
}
/** Aturan satu-ID-satu-skor: hasil lulus pertama menang; menyerah boleh diperbarui menjadi lulus; bantuan tidak pernah berkurang. */
export function gabungPercobaan(lama: Percobaan | undefined, baru: Percobaan): Percobaan {
  if (!lama) return baru;
  if (lama.lulus || !baru.lulus) return lama;
  return { ...baru, hint: Math.max(lama.hint, baru.hint), cobaan: Math.max(lama.cobaan, baru.cobaan), aktifMs: Math.max(lama.aktifMs, baru.aktifMs) };
}

// ---------- buku ----------
const RE_ALAMAT = /^[A-Z]{1,3}[1-9]\d{0,6}$/, RE_AREA = /^\$?[A-Z]{0,3}\$?\d{0,7}(?::\$?[A-Z]{0,3}\$?\d{0,7})?$/i;
const GAYA: Record<string, 'string' | 'boolean' | 'number' | 'object'> = { fmt: 'string', tebal: 'boolean', miring: 'boolean', garisBawah: 'boolean', rata: 'string', rataV: 'string', warna: 'string', latar: 'string', batas: 'object', bungkus: 'boolean', ukuran: 'number' };
function periksaNilai(v: unknown, di: string): void {
  if (v === null || typeof v === 'boolean' || angka(v) || teks(v, BATAS.teksSel)) return;
  if (obj(v) && teks(v.galat, 12) && v.galat.startsWith('#')) return;
  tolak(`Isi sel ${di} tidak dikenal.`);
}
const areaSah = (v: unknown): boolean => teks(v, 40) && v !== '' && RE_AREA.test(v);
function periksaMeta(m: unknown, nama: string): void {
  if (!obj(m)) return tolak(`Pengaturan lembar “${nama}” rusak.`);
  const buruk = (): never => tolak(`Pengaturan lembar “${nama}” rusak.`);
  for (const [k, v] of Object.entries(m)) {
    switch (k) {
      case 'lebar': case 'tinggi': if (!obj(v) || !Object.entries(v).every(([i, n]) => /^\d{1,7}$/.test(i) && angka(n))) buruk(); break;
      case 'gabung': if (!Array.isArray(v) || !v.every(areaSah)) buruk(); break;
      case 'tabel': if (!Array.isArray(v) || !v.every((t) => obj(t) && teks(t.nama, 255) && areaSah(t.area))) buruk(); break;
      case 'validasi': if (!Array.isArray(v) || !v.every((t) => obj(t) && areaSah(t.di) && teks(t.jenis, 20) && teks(t.a, BATAS.rumus))) buruk(); break;
      case 'cf': if (!Array.isArray(v) || !v.every((t) => obj(t) && areaSah(t.di) && obj(t.aturan) && obj(t.gaya))) buruk(); break;
      case 'filter': if (v !== null && !(obj(v) && areaSah(v.area) && obj(v.syarat))) buruk(); break;
      case 'pivot': case 'grafik': case 'slicer': if (!Array.isArray(v) || !v.every((t) => obj(t) && teks(t.id, 200) && areaSah(t.di))) buruk(); break;
      case 'beku': if (!obj(v) || !cacah(v.b) || !cacah(v.k)) buruk(); break;
      case 'barisSembunyi': if (!Array.isArray(v) || !v.every(cacah)) buruk(); break;
      case 'sembunyi': if (typeof v !== 'boolean') buruk(); break;
      default: buruk();
    }
  }
}
/** Periksa bentuk buku kerja. Rumus hanya disimpan sebagai teks; tidak ada yang dijalankan di sini. */
export function periksaBuku(v: unknown): BukuJSON {
  if (!obj(v) || v.versi !== 1 || !Array.isArray(v.lembar) || !v.lembar.length || v.lembar.length > BATAS.lembar || !cacah(v.aktif)) return tolak('Buku kerja tidak terbaca.');
  let n = 0; const nama = new Set<string>();
  for (const l of v.lembar as unknown[]) {
    if (!obj(l) || !teks(l.nama, 60) || !l.nama || !obj(l.sel)) return tolak('Lembar tidak terbaca.');
    const kunci = l.nama.toLowerCase(); if (nama.has(kunci)) tolak(`Nama lembar “${l.nama}” ganda.`); nama.add(kunci);
    for (const a in l.sel) {
      if (++n > BATAS.selPerBuku) tolak('Buku kerja terlalu besar.');
      const s = l.sel[a], di = `${l.nama}!${a.slice(0, 12)}`;
      if (!RE_ALAMAT.test(a) || !obj(s)) return tolak(`Alamat sel ${di} tidak sah.`);
      if (s.v !== undefined) periksaNilai(s.v, di);
      if (s.f !== undefined && !(teks(s.f, BATAS.rumus) && s.f.startsWith('='))) tolak(`Rumus di ${di} tidak terbaca.`);
      if (s.g !== undefined) { if (!obj(s.g)) return tolak(`Format di ${di} rusak.`); for (const [k, x] of Object.entries(s.g)) if (!Object.hasOwn(GAYA, k) || (x !== undefined && typeof x !== GAYA[k]) || (typeof x === 'string' && x.length > 255)) tolak(`Format di ${di} rusak.`); }
    }
    if (l.meta !== undefined) periksaMeta(l.meta, l.nama);
  }
  if (v.nama !== undefined && !(obj(v.nama) && Object.values(v.nama).every((x) => teks(x, BATAS.rumus)))) tolak('Nama rentang rusak.');
  return v as unknown as BukuJSON;
}
export function periksaPekerjaan(v: unknown): Pekerjaan {
  if (!obj(v) || !teks(v.id, 300) || !v.id || !angka(v.diubah) || !cacah(v.rev)) return tolak('Pekerjaan tersimpan tidak terbaca.');
  if (v.tambahan !== undefined && !obj(v.tambahan)) tolak('Catatan tambahan pekerjaan rusak.');
  return { id: v.id, buku: periksaBuku(v.buku), diubah: v.diubah, rev: v.rev, ...(v.tambahan === undefined ? {} : { tambahan: v.tambahan }) };
}

// ---------- migrasi: satu langkah per versi, dipakai oleh IndexedDB dan berkas cadangan ----------
/**
 * v1 (format prarilis): `pengaturan` tanpa `ukuranTeks`/`fokus`, pekerjaan tanpa `rev`, percobaan tanpa `hariLokal`/`varian`/`aktifMs`.
 * Hari lokal dihitung dari `selesai` memakai zona waktu perangkat saat migrasi.
 */
export const MIGRASI = {
  1: {
    profil: (p: Obj): Obj => ({ posisi: null, mulaiBelajar: null, nama: '', ...p, pengaturan: { ...PENGATURAN_AWAL, ...(obj(p.pengaturan) ? p.pengaturan : {}) } }),
    pekerjaan: (p: Obj): Obj => ({ rev: 1, diubah: 0, ...p }),
    percobaan: (p: Obj): Obj => ({ varian: null, aktifMs: 0, cobaan: 1, keliru: [], versiTugas: 1, konteks: 'pelajaran', mulai: p.selesai, ...p, hariLokal: hariSah(p.hariLokal) ? p.hariLokal : hariDariMs(angka(p.selesai) ? p.selesai : 0) }),
  },
} as const;
export function hariDariMs(ms: number): string { const d = new Date(ms), p = (n: number): string => String(n).padStart(2, '0'); return `${String(d.getFullYear()).padStart(4, '0')}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; }

// ---------- berkas cadangan ----------
export interface IsiCadangan { profil: Profil; pekerjaan: Pekerjaan[]; percobaan: Percobaan[] }
export interface AmplopCadangan { format: typeof FORMAT_CADANGAN; versi: number; dibuat: string; checksum: string; /** pekerjaan yang tidak bisa ikut dicadangkan */ dilewati?: string[]; isi: IsiCadangan }

const TABEL_CRC = /* @__PURE__ */ Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
/** CRC-32 atas UTF-16 + panjang teks. Mendeteksi kerusakan berkas, bukan pengaman terhadap pemalsuan. */
export function checksum(s: string): string {
  let c = 0xffffffff;
  for (let i = 0; i < s.length; i++) { const u = s.charCodeAt(i); c = TABEL_CRC[(c ^ u) & 255]! ^ (c >>> 8); c = TABEL_CRC[(c ^ (u >>> 8)) & 255]! ^ (c >>> 8); }
  return `crc32:${((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0')}:${s.length}`;
}
export function tulisCadangan(isi: IsiCadangan, kini: number): string {
  const dilewati: string[] = [];
  const pekerjaan = isi.pekerjaan.filter((p) => { try { const bersih: unknown = JSON.parse(JSON.stringify(p)); tolakKunciBerbahaya(bersih); periksaPekerjaan(bersih); return true; } catch { dilewati.push(p.id); return false; } });
  const jadi: IsiCadangan = { profil: isi.profil, pekerjaan, percobaan: isi.percobaan };
  const a: AmplopCadangan = { format: FORMAT_CADANGAN, versi: VERSI_SKEMA, dibuat: new Date(kini).toISOString(), checksum: checksum(JSON.stringify(jadi)), ...(dilewati.length ? { dilewati } : {}), isi: jadi };
  return JSON.stringify(a);
}
/** Validasi penuh. Melempar DataTidakSah dengan pesan yang bisa langsung ditampilkan. Tidak menyentuh penyimpanan. */
export function bacaCadangan(s: string): IsiCadangan {
  if (s.length > BATAS.teksCadangan) tolak('Berkas terlalu besar untuk dipulihkan.');
  if (!s.trim()) tolak('Berkas kosong.');
  let a: unknown;
  try { a = JSON.parse(s.replace(/^\uFEFF/, '')); } catch { tolak('Berkas terpotong atau bukan cadangan Excel30. Coba unduh ulang berkas cadangannya.'); }
  if (!obj(a) || a.format !== FORMAT_CADANGAN) return tolak('Ini bukan berkas cadangan Excel30.');
  if (!cacah(a.versi) || a.versi < 1) return tolak('Versi cadangan tidak terbaca.');
  if (a.versi > VERSI_SKEMA) return tolak('Cadangan ini dibuat oleh versi aplikasi yang lebih baru. Muat ulang aplikasi untuk memperbarui, lalu coba lagi.');
  if (!obj(a.isi)) return tolak('Isi cadangan tidak ditemukan.');
  tolakKunciBerbahaya(a.isi);
  if (a.checksum !== checksum(JSON.stringify(a.isi))) return tolak('Isi berkas berubah atau rusak sejak dibuat (tanda periksa tidak cocok).');
  const { profil, pekerjaan, percobaan } = a.isi;
  if (!Array.isArray(pekerjaan) || !Array.isArray(percobaan)) return tolak('Isi cadangan tidak lengkap.');
  if (pekerjaan.length > BATAS.pekerjaan || percobaan.length > BATAS.percobaan) return tolak('Isi cadangan melebihi batas yang wajar.');
  const naik = <K extends 'profil' | 'pekerjaan' | 'percobaan'>(k: K, v: unknown): unknown => (a.versi === 1 && obj(v) ? MIGRASI[1][k](v) : v);
  const isi: IsiCadangan = { profil: periksaProfil(naik('profil', profil)), pekerjaan: pekerjaan.map((x) => periksaPekerjaan(naik('pekerjaan', x))), percobaan: percobaan.map((x) => periksaPercobaan(naik('percobaan', x))) };
  const ganda = (x: { id: string }[]): boolean => new Set(x.map((y) => y.id)).size !== x.length;
  if (ganda(isi.pekerjaan) || ganda(isi.percobaan)) tolak('Cadangan memuat ID ganda.');
  return isi;
}
