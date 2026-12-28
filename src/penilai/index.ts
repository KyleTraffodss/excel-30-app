/** Penilai tugas. Semua percobaan berjalan pada salinan; sesi pelajar hanya dibaca. */
import { pecahLembar, namaArea, wajibArea } from '@/inti/alamat';
import type { BukuJSON, SelJSON } from '@/inti/model';
import { Sesi } from '@/inti/sesi';
import type { Aksi } from '@/inti/aksi';
import type { Tugas } from '@/kontrak/konten';
import type { HasilCek, HasilPeriksa, Periksa, SiapkanBuku } from '@/kontrak/penilai';
import { hitungUlang, sama, ubahSalinan, keAcuan, wilayah, type Skalar, type Utama } from './alat';
import { selBerubah } from './diagnosis';
import { jalankanCek, type Amatan, type Ktx } from './cek';

export { tersorot } from './sorot';
export { hasilPivot } from './pivot';
export { gayaBeda, LEBAR_BAWAAN } from './cek';

const utamaDari = (b: BukuJSON): Utama => ({ nama: b.lembar[b.aktif]!.nama, ke: b.aktif });
export const siapkanBuku: SiapkanBuku = (tugas, varian) => {
  const b = structuredClone(tugas.buku); if (varian === undefined) return b; const v = tugas.varian?.[varian]; if (!v) throw new Error(`Varian ${varian} tidak ada pada tugas ${tugas.id}.`);
  for (const [di, isi] of Object.entries(v.ubah)) {
    const p = pecahLembar(di), l = b.lembar.find((x) => x.nama === (p.lembar ?? b.lembar[b.aktif]!.nama)); if (!l) throw new Error(`Varian tugas ${tugas.id} menunjuk lembar yang tidak ada: ${di}.`);
    const n = namaArea(wajibArea(p.alamat)), g = l.sel[n]?.g; const s: SelJSON = typeof isi === 'string' && isi.startsWith('=') ? { f: isi } : isi === null ? {} : { v: isi }; if (g) s.g = g; if (isi === null && !g) delete l.sel[n]; else l.sel[n] = s;
  }
  return b;
};
const mulai = (t: Tugas, varian: number | undefined, jam?: () => Date): Sesi => { const s = new Sesi(siapkanBuku(t, varian), jam ? { jam } : {}); if (t.mulaiDi) { const p = pecahLembar(t.mulaiDi), a = namaArea(wajibArea(p.alamat)); s.pilihan = { lembar: p.lembar ?? s.lembar.nama, di: a.split(':')[0]!, area: a }; } return s; };
function jalankan(t: Tugas, aksi: Aksi[], varian: number | undefined, jam: (() => Date) | undefined, ketat: string | null): Sesi {
  const s = mulai(t, varian, jam); for (const a of aksi) { const h = s.jalankan(a); if (!h.ok && ketat) throw new Error(`${ketat} tugas ${t.id} gagal pada aksi ${JSON.stringify(a)}: ${h.pesan ?? ''}`); } return s;
}
/** Jalankan solusi penyusun dari keadaan awal. Melempar bila ada aksi yang ditolak. */
export const jalankanSolusi = (tugas: Tugas, varian?: number, jam?: () => Date): Sesi => jalankan(tugas, tugas.solusi.aksi, varian, jam, 'Solusi');

// ---------- pencocokan dengan contoh keliru ----------
interface Sidik { cek: Amatan[]; luar: string[]; duga: unknown }
/** Uji tambahan: semua angka masukan diganti sekaligus agar dua rumus yang kebetulan sama hasilnya terbedakan. */
function duga(k: Ktx): unknown {
  const ubah: Record<string, Skalar> = {}; let i = 0;
  for (const l of k.awal.mesin.lembar) for (const [q, s] of l.sel) if (s.f === undefined && typeof s.v === 'number' && s.v !== 0 && i < 60) { const a = `'${l.nama.replace(/'/g, "''")}'!${namaArea({ b1: Math.floor(q / 16384), b2: Math.floor(q / 16384), k1: q % 16384, k2: q % 16384 })}`; const kini = k.s.mesin.cariLembar(l.nama)?.nilai(Math.floor(q / 16384), q % 16384); if (sama(kini ?? null, keAcuan(s.v))) ubah[a] = Number.isInteger(s.v) ? s.v + 7 + 3 * i++ : Number((s.v * (1.1 + 0.03 * i++)).toPrecision(8)); }
  const di = [...new Set(k.tugas.cek.flatMap((c) => ('di' in c && (c.c === 'nilai' || c.c === 'rumus' || c.c === 'mutasi') ? [c.di] : [])))]; if (!di.length || !i) return null;
  const u = ubahSalinan(k.s, {}, k.utama); for (const [a, v] of Object.entries(ubah)) { const p = pecahLembar(a), r = wajibArea(p.alamat); u.tulis(u.mesin.cariLembar(p.lembar!)!, r.b1, r.k1, { v }); } hitungUlang(u);
  return di.map((x) => { const p = pecahLembar(x), l = u.mesin.cariLembar(p.lembar ?? k.utama.nama) ?? u.mesin.lembar[k.utama.ke]!, r = wajibArea(p.alamat), o: unknown[] = []; for (let b = r.b1; b <= Math.min(r.b2, r.b1 + 200); b++) for (let c = r.k1; c <= Math.min(r.k2, r.k1 + 20); c++) { const v = l.nilai(b, c); o.push(typeof v === 'number' ? Number(v.toPrecision(9)) : keAcuan(v)); } return o; });
}
const sidik = (k: Ktx): Sidik => ({ cek: k.tugas.cek.map((c, i) => jalankanCek(c, k, i)), luar: selBerubah(k, k.s).map((x) => `${x.l.nama}!${x.p.b},${x.p.k}`), duga: duga(k) });
interface Simpanan { acuan: Sesi | null; alternatif: Sesi[]; acuanUbah: Map<string, Sesi>; keliru: (Sidik | null)[] | null }
const simpanan = new WeakMap<Tugas, Map<string, Simpanan>>();

export const periksa: Periksa = (tugas, sesi, opsi = {}) => {
  const varian = opsi.varian, jam = sesi.mesin.jam, utama = utamaDari(tugas.buku), kunci = `${varian ?? '-'}|${jam().toDateString()}`;
  let peta = simpanan.get(tugas); if (!peta) simpanan.set(tugas, (peta = new Map())); let x = peta.get(kunci);
  if (!x) { let acuan: Sesi | null = null; try { acuan = jalankanSolusi(tugas, varian, jam); } catch { /* penyusun diberi tahu lewat tes konten; pelajar tetap dilayani */ } peta.set(kunci, (x = { acuan, alternatif: [], acuanUbah: new Map(), keliru: null })); }
  const s = sesi.salinan(); s.aktif = sesi.aktif; s.pilihan = { ...sesi.pilihan }; s.jejak.push(...sesi.jejak);
  const k: Ktx = { tugas, varian, utama, r: wilayah(sesi), awal: mulai(tugas, varian, jam), s, acuan: x.acuan, alternatif: x.alternatif, acuanUbah: x.acuanUbah };
  const amat = tugas.cek.map((c, i) => jalankanCek(c, k, i)); const gagal = amat.map((a, i) => ({ a, i })).filter((y) => y.a.status === 'salah');
  const cek: HasilCek[] = amat.map((a, i) => { if (a.status !== 'salah') return { ke: i, status: a.status, pesan: a.pesan }; const j = a.jelas!(); return { ke: i, status: 'salah', pesan: j.pesan, kode: j.kode, ...(j.bukti ? { bukti: j.bukti } : {}) }; });
  const belumDinilai = amat.filter((a) => a.status === 'belumDinilai').length;
  if (!gagal.length) return { lulus: amat.some((a) => a.status === 'benar') || amat.length === 0, cek, utama: null, nilaiBenarCaraLain: false, belumDinilai };
  const nilaiBenarCaraLain = gagal.every((y) => y.a.cara) && tugas.cek.some((c, i) => (c.c === 'nilai' || c.c === 'mutasi') && amat[i]!.status === 'benar');
  if (nilaiBenarCaraLain) for (const y of gagal) cek[y.i]!.pesan = `Hasilmu sudah benar, dan caramu memang bisa dipakai. ${cek[y.i]!.pesan}`;
  const inti = gagal.find((y) => !y.a.cara) ?? gagal[0]!; let utamaCek = cek[inti.i]!;
  // sama persis dengan contoh keliru penyusun → pakai umpannya
  const milik: Sidik = { cek: amat, luar: selBerubah(k, k.s).map((y) => `${y.l.nama}!${y.p.b},${y.p.k}`), duga: duga(k) };
  x.keliru ??= tugas.keliru.map((q) => { try { const ks = jalankan(tugas, q.aksi, varian, jam, null); return sidik({ ...k, s: ks, awal: k.awal }); } catch { return null; } });
  const cocok = x.keliru.findIndex((q) => q !== null && q.cek.some((c) => c.status === 'salah') && q.cek.every((c, i) => c.status === amat[i]!.status && (c.status !== 'salah' || c.sidik === amat[i]!.sidik)) && JSON.stringify(q.duga) === JSON.stringify(milik.duga) && (q.luar.length === 0 ? milik.luar.length === 0 : q.luar.every((y) => milik.luar.includes(y))));
  if (cocok >= 0) { const q = tugas.keliru[cocok]!; const b = q.bukti ?? utamaCek.bukti; utamaCek = { ke: inti.i, status: 'salah', pesan: q.umpan, kode: q.kode, ...(b ? { bukti: b.includes('!') ? b : `${utama.nama.match(/^[A-Za-z_][\w.]*$/) ? utama.nama : `'${utama.nama.replace(/'/g, "''")}'`}!${b}` } : {}) }; cek[inti.i] = utamaCek; }
  return { lulus: false, cek, utama: utamaCek, nilaiBenarCaraLain, belumDinilai } satisfies HasilPeriksa;
};
