/**
 * Diagnosis umum: dipakai bila perilaku pelajar tidak cocok dengan contoh keliru pada tugas.
 * Setiap pesan = bukti di lembar + satu langkah perbaikan, tanpa menyebut jawaban.
 */
import { alamat, didalam, namaArea, type Area } from '@/inti/alamat';
import { bacaAngka } from '@/inti/masukan';
import { KANONIK, INDONESIA } from '@/inti/leksikal';
import type { LembarKerja } from '@/inti/mesin';
import { apakahGalat, dariSerial, keTeks, serialDari, teksKeAngka, type Galat, type Nilai } from '@/inti/nilai';
import { telusuri, type Simpul } from '@/inti/pengurai';
import type { Sesi } from '@/inti/sesi';
import { FUNGSI } from '@/inti/fungsi/daftar';
import type { Acuan, KodeKeliru } from '@/kontrak/konten';
import { daftar, jenisIsi, katakan, keAcuan, polaRumus, rapatkan, rujukanSimpul, rumusDi, sama, sebut, selDi, titik, uraiAman, type Rujuk, type Skalar } from './alat';
import type { Ktx, Penjelasan } from './cek';

type P = { b: number; k: number };
export interface Bahan { s: Sesi; acuan: Sesi | null; l: LembarKerja; a: Area; h: Acuan[][]; salah: P[]; lebih: P[]; ubah?: Record<string, Skalar>; /** lembar pelajar sebelum mutasi */ sebelum?: LembarKerja }

const isiAsli = (l: LembarKerja, b: number, k: number): string => { const s = selDi(l, b, k); return s?.f ?? JSON.stringify(keAcuan(l.nilai(b, k))); };
/** Sel yang isinya diubah pelajar dibanding keadaan awal. */
export function selBerubah(k: Ktx, s: Sesi): { l: LembarKerja; l0: LembarKerja | undefined; p: P }[] {
  const o: { l: LembarKerja; l0: LembarKerja | undefined; p: P }[] = [];
  for (const l of s.mesin.lembar) { const l0 = k.awal.mesin.cariLembar(l.nama); const semua = new Set([...l.sel.keys(), ...(l0?.sel.keys() ?? [])]); for (const q of semua) { const p = { b: Math.floor(q / 16384), k: q % 16384 }; if (l0 ? isiAsli(l, p.b, p.k) !== isiAsli(l0, p.b, p.k) : isiAsli(l, p.b, p.k) !== 'null') o.push({ l, l0, p }); } }
  return o;
}
const judulkah = (l0: LembarKerja, p: P): boolean => typeof l0.nilai(p.b, p.k) === 'string' && selDi(l0, p.b, p.k)?.f === undefined && (p.b === 0 || l0.nilai(p.b - 1, p.k) === null) && (l0.nilai(p.b + 1, p.k) !== null || [p.k - 1, p.k + 1].some((x) => x >= 0 && typeof l0.nilai(p.b, x) === 'string') || p.b === 0);
/** Jelaskan data awal yang berubah tanpa diminta. */
export function telusuriPerubahan(k: Ktx, l0: LembarKerja, l: LembarKerja, beda: P[]): Penjelasan {
  const p = beda.find((x) => judulkah(l0, x)) ?? beda[0]!, n = alamat(p.b, p.k), lama = l0.nilai(p.b, p.k), kini = l.nilai(p.b, p.k), f = selDi(l, p.b, p.k)?.g?.fmt;
  if (judulkah(l0, p)) return { kode: 'judul-tertimpa', bukti: sebut(l, p), pesan: `Judul ${katakan(lama)} di \`${n}\` ${kini === null ? 'terhapus' : `berganti menjadi ${katakan(kini, f, k.r)}`}. Tekan Batalkan, lalu isi di sel yang diminta.` };
  return { kode: 'data-berubah', bukti: sebut(l, p), pesan: `Data awal di \`${n}\` berubah dari ${katakan(lama, selDi(l0, p.b, p.k)?.g?.fmt, k.r)} menjadi ${katakan(kini, f, k.r)}${beda.length > 1 ? `, dan ada ${beda.length - 1} sel lain yang ikut berubah` : ''}. Tekan Batalkan sampai datanya kembali, lalu lanjutkan.` };
}

export function diagnosaNilai(k: Ktx, d: Bahan): Penjelasan {
  const { l } = d, bukti = d.salah[0] ?? d.lebih[0]!; const p = bukti, harap = d.h[p.b - d.a.b1]?.[p.k - d.a.k1] ?? null, v = l.nilai(p.b, p.k), n = alamat(p.b, p.k), f = selDi(l, p.b, p.k)?.g?.fmt;
  const j = (kode: KodeKeliru, pesan: string, b: string = sebut(l, p)): Penjelasan => ({ kode, pesan, bukti: b }); const kt = (x: Nilai | Acuan): string => katakan(x, f, k.r);
  // 1. Data atau judul yang dirusak adalah akar masalah.
  const target = (lm: LembarKerja, q: P): boolean => lm.nama === l.nama && didalam(d.a, q.b, q.k);
  const berubah = selBerubah(k, k.s).filter((x) => !target(x.l, x.p)); const rusak = berubah.filter((x) => { if (!x.l0) return false; const i0 = isiAsli(x.l0, x.p.b, x.p.k); if (i0 === 'null') return false; const la = k.acuan?.mesin.cariLembar(x.l.nama); return !la || isiAsli(la, x.p.b, x.p.k) === i0; });
  // 2. Jawaban ada di tempat lain.
  if (v === null && harap !== null) {
    const nyasar = berubah.find((x) => { const w = x.l.nilai(x.p.b, x.p.k); return w !== null && (sama(w, harap) || (d.sebelum === undefined && keTeks(w) === keTeks(typeof harap === 'object' ? null : harap))); }) ?? (berubah.length === 1 && berubah[0]!.l.nilai(berubah[0]!.p.b, berubah[0]!.p.k) !== null ? berubah[0] : undefined);
    if (nyasar) { const m = alamat(nyasar.p.b, nyasar.p.k), menimpa = nyasar.l0?.nilai(nyasar.p.b, nyasar.p.k) ?? null; return menimpa !== null ? j(judulkah(nyasar.l0!, nyasar.p) ? 'judul-tertimpa' : 'data-berubah', `Isianmu masuk ke \`${m}\` dan menimpa ${katakan(menimpa, undefined, k.r)}. Tekan Batalkan, lalu isi di \`${n}\`.`, sebut(nyasar.l, nyasar.p)) : j('sel-salah', `Isianmu ada di \`${m}\`${nyasar.l.nama === l.nama ? '' : ` pada lembar “${nyasar.l.nama}”`}, sedangkan \`${n}\` masih kosong. Potong isian itu, lalu tempel di \`${n}\`.`, sebut(nyasar.l, nyasar.p)); }
    if (rusak.length) return telusuriPerubahan(k, rusak[0]!.l0!, rusak[0]!.l, rusak.map((x) => x.p));
    const kosong = d.salah.filter((q) => l.nilai(q.b, q.k) === null), isi = titik(d.a).some((q) => l.nilai(q.b, q.k) !== null);
    return j('belum-diisi', isi ? `${daftar(rapatkan(kosong))} masih kosong. Lanjutkan dengan menyalin rumus dari sel yang sudah terisi.` : `\`${n}\` masih kosong. Ketuk sel itu, isi, lalu tekan Enter.`);
  }
  if (rusak.length) return telusuriPerubahan(k, rusak[0]!.l0!, rusak[0]!.l, rusak.filter((x) => x.l === rusak[0]!.l).map((x) => x.p));
  const ru = rumusDi(l, p.b, p.k), ast = ru && uraiAman(ru.f);
  // 3. Galat menjelaskan dirinya sendiri.
  if (apakahGalat(v)) return diagnosaGalat(k, d, p, v, ru, ast);
  if (!ru) return diagnosaTetap(d, p, v, harap, j, kt);
  const la = d.acuan?.mesin.cariLembar(l.nama); const ra = la && (rumusDi(la, p.b, p.k) ?? (d.salah.length ? null : rumusDi(la, d.a.b1, d.a.k1))), aa = ra && uraiAman(ra.f);
  if (ast) { const x = diagnosaRumus(k, d, p, v, harap, ru, ast, la && ra && aa ? { l: la, r: ra, ast: aa } : null, j, kt); if (x) return x; }
  // 4. Bentuk hasil.
  if (harap === null) return j(v === 0 || v === '' ? 'kosong-vs-nol' : 'nilai-salah', v === '' ? `\`${n}\` berisi teks kosong, bukan benar-benar kosong. Periksa bagian \`""\` di rumusnya.` : `\`${n}\` seharusnya kosong, tetapi berisi ${kt(v)}. Periksa batas area hasilnya.`);
  const situasi = d.ubah ? `Saat ${daftar(Object.keys(d.ubah))} diganti di salinan, ` : '';
  return j('nilai-salah', `${situasi ? `${situasi}hasil` : 'Hasil'} rumus di \`${n}\` menjadi ${kt(v)} dan belum sesuai. Klik rumusnya, lalu cocokkan setiap sel yang tersorot dengan permintaan soal.`);
}

type J = (kode: KodeKeliru, pesan: string, bukti?: string) => Penjelasan;
function diagnosaTetap(d: Bahan, p: P, v: Nilai, harap: Acuan, j: J, kt: (x: Nilai | Acuan) => string): Penjelasan {
  const n = alamat(p.b, p.k), la = d.acuan?.mesin.cariLembar(d.l.nama), perluRumus = !!la && !!rumusDi(la, p.b, p.k);
  if (typeof v === 'string' && v.trim().startsWith('=') === false && /^\s*'?[A-Z]+\([^)]*\)?$/i.test(v) && perluRumus) return j('tipe-teks', `Isi \`${n}\` terbaca sebagai teks “${v}”. Tambahkan tanda \`=\` di paling depan supaya dihitung.`);
  if (typeof v === 'string' && typeof harap === 'number') {
    const t = v.trim(); if (/^rp/i.test(t)) return j('format-sebagai-teks', `\`${n}\` berisi teks ${kt(v)}, bukan angka. Ketik angkanya saja tanpa Rp dan titik. Tampilan Rupiah diatur lewat format.`);
    if (teksKeAngka(t) !== null || bacaAngka(t, INDONESIA) || bacaAngka(t, KANONIK)) return j('tipe-teks', `\`${n}\` terlihat seperti angka, tetapi tersimpan sebagai teks. Hapus tanda petik di depannya atau ubah formatnya, lalu ketik ulang.`);
    return j('tipe-salah', `\`${n}\` berisi teks ${kt(v)}, padahal yang diminta angka. Ketik angkanya saja, tanpa satuan.`);
  }
  if (typeof v === 'number' && typeof harap === 'string') return j('tipe-salah', /^0\d/.test(harap) ? `\`${n}\` tersimpan sebagai angka ${kt(v)}, sehingga nol di depannya hilang. Awali ketikan dengan tanda petik tunggal supaya disimpan sebagai teks.` : `\`${n}\` berisi angka, padahal yang diminta teks. Ketik ulang sesuai tulisan di soal.`);
  if (perluRumus && (d.ubah || sama(v, harap))) return j('nilai-tempel', `Isi \`${n}\` (${kt(v)}) diketik langsung, jadi tetap sama walaupun ${d.ubah ? daftar(Object.keys(d.ubah)) + ' diganti' : 'datanya diganti'}. Awali dengan \`=\` lalu tunjuk sel sumbernya.`);
  if (perluRumus) return j('nilai-tempel', `\`${n}\` berisi ${kt(v)} yang diketik langsung. Biarkan Excel yang menghitung: awali dengan \`=\` lalu tunjuk sel datanya.`);
  if (typeof v === 'number' && typeof harap === 'number') {
    if (Math.abs(v - harap * 100) < 1e-9 * Math.max(1, Math.abs(v)) && Math.abs(harap) <= 10 && harap !== 0) return j('tipe-salah', `\`${n}\` berisi ${v}, yang berarti ${v * 100}%. Ketik angkanya beserta tanda %.`);
    if (/[dy]/i.test(selDi(d.l, p.b, p.k)?.g?.fmt ?? '') || harap > 36000) { const x = dariSerial(v); if (x.hari <= 12 && serialDari(x.tahun, x.hari, x.bulan) === harap) return j('tanggal-salah', `\`${n}\` terbaca tanggal ${x.hari} bulan ${x.bulan}. Hari dan bulannya tertukar. Ketik dengan urutan hari, bulan, tahun.`); }
    if (v !== 0 && [10, 100, 1000, 1e4, 1e6].some((q) => sama(v * q, harap) || sama(v / q, harap))) return j('nilai-salah', `Banyaknya nol di \`${n}\` belum pas (${kt(v)}). Bandingkan lagi dengan angka di soal.`);
  }
  if (typeof v === 'string' && typeof harap === 'string') {
    if (v.replace(/\s+/g, '') === harap.replace(/\s+/g, '')) return j('spasi', `Tulisannya sudah tepat, tetapi spasi di \`${n}\` berbeda. Periksa awal, akhir, dan jarak antarkata.`);
    if (v.toLowerCase() === harap.toLowerCase()) return j('nilai-salah', `Tulisannya sudah tepat, tetapi huruf besar-kecil di \`${n}\` berbeda. Samakan dengan soal.`);
    if (perluRumus) return j('nilai-tempel', `\`${n}\` diketik langsung. Buat rumusnya dengan \`=\`.`);
  }
  if (harap === null) return j(v === 0 || v === '' ? 'kosong-vs-nol' : 'nilai-salah', v === 0 ? `\`${n}\` berisi 0. Nol berarti sudah dicatat dan nilainya nol. Kalau belum ada catatan, biarkan kosong dengan tombol Delete.` : `\`${n}\` seharusnya kosong. Pilih selnya lalu tekan Delete.`);
  return j('nilai-salah', `\`${n}\` berisi ${kt(v)}. Bandingkan lagi dengan permintaan soal, lalu perbaiki isinya.`);
}

function jarak(a: string, b: string): number { let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const t = [i]; for (let q = 1; q <= b.length; q++) t.push(Math.min(r[q]! + 1, t[q - 1]! + 1, r[q - 1]! + (a[i - 1] === b[q - 1] ? 0 : 1))); r = t; } return r[b.length]!; }
function diagnosaGalat(k: Ktx, d: Bahan, p: P, v: Galat, ru: { f: string; b: number; k: number } | null, ast: Simpul | null): Penjelasan {
  const { l } = d, n = alamat(p.b, p.k); const rj = ast && ru ? rujukanSimpul(d.s.mesin, l, ru.b, ru.k, ast) : []; const situasi = d.ubah ? `Saat ${daftar(Object.keys(d.ubah))} diganti di salinan, ` : '';
  const j = (kode: KodeKeliru, pesan: string, bukti = sebut(l, p)): Penjelasan => ({ kode, bukti, pesan: situasi ? situasi + pesan : pesan });
  // Galat yang hanya terusan dari sel sumber: tunjuk akarnya.
  for (const r of rj) if ((r.a.b2 - r.a.b1 + 1) * (r.a.k2 - r.a.k1 + 1) <= 5000) for (const q of titik(r.a)) { const w = r.l.nilai(q.b, q.k); if (apakahGalat(w) && w.kode === v.kode && !(r.l === l && q.b === p.b && q.k === p.k) && v.kode !== '#SIKLUS!') return j('galat', `\`${n}\` menampilkan \`${v.kode}\` karena mengambil \`${alamat(q.b, q.k)}\` yang juga galat. Perbaiki sel sumbernya lebih dulu.`, sebut(r.l, q)); }
  switch (v.kode) {
    case '#DIV/0!': {
      let q: Rujuk | undefined; if (ast) telusuri(ast, (x) => { if (x.j === 'biner' && x.op === '/' && x.b.j === 'ref') q ??= rujukanSimpul(d.s.mesin, l, ru!.b, ru!.k, x.b)[0]; });
      const w = q && q.l.nilai(q.a.b1, q.a.k1); if (q && ru) { const la = d.acuan?.mesin.cariLembar(l.nama), h = la && la.nilai(p.b, p.k); if (h !== undefined && !apakahGalat(h) && polaBergeser(k, d, p, ru)) return polaBergeser(k, d, p, ru)!; }
      return j('galat', q ? `\`${n}\` membagi dengan \`${namaArea(q.a)}\` yang ${w === null ? 'kosong' : 'bernilai nol'}, jadi muncul \`#DIV/0!\`. Periksa pembaginya, atau siapkan jalan lain bila nol memang mungkin.` : `\`#DIV/0!\` di \`${n}\` berarti tidak ada angka yang bisa dipakai membagi. Periksa apakah area sumbernya berisi angka.`, q ? sebut(q.l, q.a) : undefined);
    }
    case '#N/A': {
      const h = d.h[p.b - d.a.b1]?.[p.k - d.a.k1]; const kunci = cariKunci(d, ru, ast); const teksKunci = kunci ? ` ${katakan(kunci.v)}` : '';
      if (kunci && typeof kunci.v === 'string' && kunci.di.some((w) => typeof w === 'string' && w !== kunci.v && w.trim().toLowerCase() === (kunci.v as string).trim().toLowerCase())) return j('spasi', `yang dicari${teksKunci} mirip dengan isi daftar, tetapi spasinya berbeda. Rapikan spasi pada kunci sebelum mencari.`.replace(/^y/, situasi ? 'y' : 'Y'), sebut(kunci.l, kunci.p));
      if (kunci && kunci.di.some((w) => w !== null && typeof w !== typeof kunci.v && keTeks(w).trim() === keTeks(kunci.v).trim())) return j('tipe-salah', `kode${teksKunci} ada di daftar, tetapi tipenya berbeda: yang satu teks, yang satu angka. Samakan tipenya lebih dulu.`.replace(/^k/, situasi ? 'k' : 'K'), sebut(kunci.l, kunci.p));
      if (h !== undefined && (h === null || typeof h !== 'object')) { const ada = kunci && kunci.di.some((w) => sama(w, keAcuan(kunci.v), { longgar: true })); if (!ada) return j('tidak-ditangani', `\`${n}\` menampilkan \`#N/A\` karena${teksKunci || ' yang dicari'} tidak ada di daftar. Apa yang sebaiknya tampil bila kodenya tidak ditemukan?`); return j('rentang-kurang', `\`${n}\` menampilkan \`#N/A\`, padahal${teksKunci} ada di data. Periksa area pencariannya dari baris pertama sampai terakhir.`); }
      return j('galat', `\`#N/A\` di \`${n}\` berarti yang dicari${teksKunci} belum ditemukan. Cocokkan kunci dengan kolom pencariannya.`);
    }
    case '#NAME?': {
      const f: string[] = []; if (ast) telusuri(ast, (x) => { if (x.j === 'fungsi' && !FUNGSI.has(x.nama)) f.push(x.nama); }); const m = f[0] && [...FUNGSI.keys()].filter((x) => !x.includes('.')).map((x) => [x, jarak(x, f[0]!)] as const).sort((a, b) => a[1] - b[1])[0];
      return j('galat', f[0] ? `Excel tidak mengenal \`${f[0]}\` di \`${n}\`. ${m && m[1] <= 2 ? `Mungkin maksudmu \`${m[0]}\`. ` : ''}Periksa ejaan nama fungsinya.` : `Ada kata di rumus \`${n}\` yang tidak dikenal. ${v.rincian || 'Teks di dalam rumus harus diapit tanda kutip.'}`);
    }
    case '#VALUE!': {
      for (const r of rj) if (r.a.b1 === r.a.b2 && r.a.k1 === r.a.k2) { const w = r.l.nilai(r.a.b1, r.a.k1); if (typeof w === 'string' && teksKeAngka(w) === null) return j('tipe-teks', `\`${n}\` menampilkan \`#VALUE!\` karena \`${namaArea(r.a)}\` berisi teks ${katakan(w)} yang ikut dihitung. Arahkan rumus ke sel angka, atau perbaiki isi sel itu.`, sebut(r.l, r.a)); }
      return j('galat', `\`#VALUE!\` di \`${n}\`: ${v.rincian || 'ada bagian rumus yang tipenya tidak cocok.'} Periksa setiap bagian di dalam kurung.`);
    }
    case '#REF!': return j('galat', `Rumus di \`${n}\` menunjuk sel yang sudah tidak ada. Tekan Batalkan, atau ganti bagian \`#REF!\` dengan sel yang benar.`);
    case '#SPILL!': return j('spill-terhalang', `Hasil di \`${n}\` butuh beberapa sel kosong. ${v.rincian || 'Ada isi yang menghalangi.'} Kosongkan sel penghalang itu.`, /terhalang ([A-Z]+\d+)/.exec(v.rincian)?.[1] ? `${sebut(l, p).split('!').slice(0, -1).join('!')}!${/terhalang ([A-Z]+\d+)/.exec(v.rincian)![1]}` : undefined);
    case '#SIKLUS!': return j('siklus', `Rumus di \`${n}\` ikut menghitung dirinya sendiri. ${rj.some((r) => r.l === l && didalam(r.a, p.b, p.k)) ? `Rentangnya mencakup \`${n}\`. Hentikan rentang sebelum sel hasil.` : 'Telusuri sel yang dirujuk, lalu putuskan lingkarannya.'}`);
    case '#NUM!': return j('galat', `\`#NUM!\` di \`${n}\`: angkanya di luar batas yang bisa dihitung. Periksa angka yang dimasukkan ke rumus.`);
    default: return j('galat', `\`${n}\` menampilkan \`${v.kode}\`. ${v.rincian || 'Periksa apakah hasilnya memang ada.'}`);
  }
}
/** Kunci dan kolom pencarian fungsi lookup pertama. */
function cariKunci(d: Bahan, ru: { b: number; k: number } | null, ast: Simpul | null): { v: Nilai; l: LembarKerja; p: P; di: Nilai[] } | null {
  let o: { v: Nilai; l: LembarKerja; p: P; di: Nilai[] } | null = null; if (!ast || !ru) return null;
  telusuri(ast, (x) => { if (o || x.j !== 'fungsi' || !['VLOOKUP', 'XLOOKUP', 'MATCH', 'XMATCH', 'HLOOKUP'].includes(x.nama) || !x.arg[0] || !x.arg[1]) return; const m = d.s.mesin, r = rujukanSimpul(m, d.l, ru.b, ru.k, x.arg[1])[0], q = rujukanSimpul(m, d.l, ru.b, ru.k, x.arg[0])[0]; if (!r) return; try { const h = m.hitungSimpul(x.arg[0], d.l, ru.b, ru.k); const v = (Array.isArray(h) ? h[0]![0]! : h) as Nilai; const a = x.nama === 'VLOOKUP' ? { ...r.a, k2: r.a.k1 } : x.nama === 'HLOOKUP' ? { ...r.a, b2: r.a.b1 } : r.a; o = { v, l: q?.l ?? d.l, p: q ? { b: q.a.b1, k: q.a.k1 } : { b: ru.b, k: ru.k }, di: titik(a).slice(0, 20000).map((t) => r.l.nilai(t.b, t.k)) }; } catch { /* abaikan */ } });
  return o;
}

// ---------- perbandingan struktur rumus ----------
interface Struktur { fungsi: string[]; op: string[]; angka: number[]; teks: string[]; ref: string[] }
function struktur(m: Sesi['mesin'], l: LembarKerja, b: number, k: number, s: Simpul): Struktur {
  const o: Struktur = { fungsi: [], op: [], angka: [], teks: [], ref: [] };
  telusuri(s, (x) => { if (x.j === 'fungsi') o.fungsi.push(x.nama); else if (x.j === 'biner') o.op.push(x.op); else if (x.j === 'angka') o.angka.push(x.v); else if (x.j === 'teks') o.teks.push(x.v); else if (x.j === 'persen') o.op.push('%'); else if (x.j === 'ref' || x.j === 'tabel' || x.j === 'nama') o.ref.push(...rujukanSimpul(m, l, b, k, x).map((r) => sebut(r.l, r.a))); });
  return o;
}
/** Bentuk teks simpul dengan alamat mutlak; operator dan pembanding bisa disamarkan. */
function bentuk(m: Sesi['mesin'], l: LembarKerja, b: number, k: number, s: Simpul | null, samar: 'tidak' | 'banding' | 'op' = 'tidak'): string {
  const g = (x: Simpul | null): string => bentuk(m, l, b, k, x, samar); if (!s) return '';
  switch (s.j) {
    case 'angka': return String(s.v); case 'logika': return String(Number(s.v)); case 'galat': return s.v; case 'nama': return s.nama.toLowerCase();
    case 'teks': return JSON.stringify(samar === 'banding' ? s.v.replace(/^(<=|>=|<>|<|>|=)/, '?') : s.v);
    case 'ref': case 'tabel': return rujukanSimpul(m, l, b, k, s).map((r) => sebut(r.l, r.a)).join('+');
    case 'biner': return `(${g(s.a)}${samar === 'op' || (samar === 'banding' && /[<>=]/.test(s.op)) ? '?' : s.op}${g(s.b)})`;
    case 'unari': return `${s.op}${g(s.a)}`; case 'persen': return s.a.j === 'angka' ? String(s.a.v / 100) : `${g(s.a)}%`; case 'tumpah': case 'irisan': return `${s.j}${g(s.a)}`;
    case 'fungsi': return `${s.nama}(${s.arg.map(g).join(',')})`; case 'panggil': return `${g(s.f)}(${s.arg.map(g).join(',')})`; case 'larik': return `{${s.isi.map((r) => r.map(g).join(',')).join(';')}}`;
  }
}
const urutSama = (a: string[], b: string[]): boolean => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const banding = (s: Simpul): string[] => { const o: string[] = []; telusuri(s, (x) => { if (x.j === 'biner' && /[<>=]/.test(x.op)) o.push(x.op); else if (x.j === 'teks') { const m = /^(<=|>=|<>|<|>|=)/.exec(x.v); if (m) o.push(m[1]!); } }); return o; };
const cari = (s: Simpul, nama: string[]): Extract<Simpul, { j: 'fungsi' }> | null => { let o: Extract<Simpul, { j: 'fungsi' }> | null = null; telusuri(s, (x) => { if (!o && x.j === 'fungsi' && nama.includes(x.nama)) o = x; }); return o; };
const AGREGAT = ['SUM', 'AVERAGE', 'MIN', 'MAX', 'COUNT', 'COUNTA', 'SUBTOTAL', 'PRODUCT', 'MEDIAN', 'COUNTBLANK'];
const BERSYARAT = ['SUMIF', 'SUMIFS', 'COUNTIF', 'COUNTIFS', 'AVERAGEIF', 'AVERAGEIFS', 'MINIFS', 'MAXIFS'];
const TANGGAL = ['DATE', 'EOMONTH', 'EDATE', 'NETWORKDAYS', 'NETWORKDAYS.INTL', 'WORKDAY', 'WORKDAY.INTL', 'DATEDIF', 'YEAR', 'MONTH', 'DAY', 'WEEKDAY', 'DATEVALUE'];
const ARTI: Record<string, string> = { SUM: 'menjumlahkan semua angka', AVERAGE: 'mencari rata-rata', MIN: 'mencari nilai terkecil', MAX: 'mencari nilai terbesar', COUNT: 'menghitung semua sel yang berisi angka, termasuk nol', COUNTA: 'menghitung semua sel yang terisi, termasuk teks', COUNTBLANK: 'menghitung sel kosong', PRODUCT: 'mengalikan semua angka', SUMIF: 'menjumlah dengan satu syarat', COUNTIF: 'menghitung baris dengan satu syarat', LEFT: 'mengambil huruf dari kiri', RIGHT: 'mengambil huruf dari kanan', MID: 'mengambil huruf dari tengah', LEN: 'menghitung banyaknya huruf', UPPER: 'membuat semua huruf besar', LOWER: 'membuat semua huruf kecil', PROPER: 'membesarkan huruf pertama tiap kata', TRIM: 'merapikan spasi', UNIQUE: 'membuang isian berulang', SORT: 'mengurutkan', FILTER: 'menyaring baris', ROUND: 'membulatkan', INT: 'membulatkan ke bawah' };

function polaBergeser(k: Ktx, d: Bahan, p: P, ru: { f: string; b: number; k: number }): Penjelasan | null {
  const { l } = d, sel = titik(d.a), asal = sel.map((q) => ({ q, r: rumusDi(l, q.b, q.k) })).filter((x) => x.r && !x.r.tumpah); if (asal.length < 2) return null; const pertama = asal[0]!; if (pertama.q.b === p.b && pertama.q.k === p.k) return null;
  if (d.salah.some((q) => q.b === pertama.q.b && q.k === pertama.q.k) || polaRumus(pertama.r!.f, pertama.q.b, pertama.q.k) !== polaRumus(ru.f, ru.b, ru.k)) return null;
  const ast = uraiAman(ru.f), a0 = uraiAman(pertama.r!.f); if (!ast || !a0) return null; const kini = rujukanSimpul(d.s.mesin, l, ru.b, ru.k, ast).filter((r) => r.s), dulu = rujukanSimpul(d.s.mesin, l, pertama.q.b, pertama.q.k, a0).filter((r) => r.s);
  const la = d.acuan?.mesin.cariLembar(l.nama), ra = la && rumusDi(la, p.b, p.k), aa = ra && uraiAman(ra.f); const benar = aa ? rujukanSimpul(d.acuan!.mesin, la!, ra!.b, ra!.k, aa).map((r) => sebut(r.l, r.a)) : null; const n = alamat(p.b, p.k), n0 = alamat(pertama.q.b, pertama.q.k);
  const salahnya = kini.findIndex((r) => (benar ? !benar.includes(sebut(r.l, r.a)) : r.l.nilai(r.a.b1, r.a.k1) === null)); if (salahnya < 0) return null; const r = kini[salahnya]!, r0 = dulu[salahnya]!; const geser = sebut(r.l, r.a) !== sebut(r0.l, r0.a), w = r.l.nilai(r.a.b1, r.a.k1), satu = r.a.b1 === r.a.b2 && r.a.k1 === r.a.k2;
  return geser ? { kode: 'referensi-bergeser', bukti: sebut(r.l, r.a), pesan: `\`${n0}\` sudah tepat, tetapi di \`${n}\` rumusnya menunjuk \`${namaArea(r.a)}\`${satu ? ` (${katakan(w, selDi(r.l, r.a.b1, r.a.k1)?.g?.fmt, k.r)})` : ''}. Referensi itu ikut bergeser saat disalin. Kunci bagian yang harus diam dengan \`$\`, lalu salin ulang.` } : { kode: 'referensi-terkunci', bukti: sebut(r.l, r.a), pesan: `\`${n0}\` dan \`${n}\` sama-sama menunjuk \`${namaArea(r.a)}\`, padahal barisnya berbeda. Lepas \`$\` pada bagian yang harus ikut bergerak, lalu salin ulang.` };
}

function diagnosaRumus(k: Ktx, d: Bahan, p: P, v: Nilai, harap: Acuan, ru: { f: string; b: number; k: number; tumpah: boolean }, ast: Simpul, ac: { l: LembarKerja; r: { f: string; b: number; k: number }; ast: Simpul } | null, j: J, kt: (x: Nilai | Acuan) => string): Penjelasan | null {
  const { l, s } = d, m = s.mesin, n = alamat(p.b, p.k), rj = rujukanSimpul(m, l, ru.b, ru.k, ast), st = struktur(m, l, ru.b, ru.k, ast); const saat = d.ubah ? `Saat ${daftar(Object.keys(d.ubah))} diganti di salinan, ` : ''; const awali = (t: string): string => (saat ? saat + t.charAt(0).toLowerCase() + t.slice(1) : t);
  if (!rj.length && !st.fungsi.some((f) => ['TODAY', 'NOW', 'DATE', 'SEQUENCE'].includes(f))) return j('nilai-tempel', `Rumus di \`${n}\` hanya berisi angka yang diketik, jadi tidak membaca sel mana pun. Ganti angka itu dengan alamat sel datanya.`);
  const geser = polaBergeser(k, d, p, ru); if (geser) return geser;
  // IFERROR/IFNA yang menutupi galat
  if (ast.j === 'fungsi' && (ast.nama === 'IFERROR' || ast.nama === 'IFNA') && ast.arg[0]) { try { const h = m.hitungSimpul(ast.arg[0], l, ru.b, ru.k), w = Array.isArray(h) ? h[0]![0] : h; if (apakahGalat(w)) return j('galat-disembunyikan', awali(`\`${ast.nama}\` di \`${n}\` menutupi galat \`${w.kode}\`, sehingga yang tampil hanya ${kt(v)}. Lepas dulu \`${ast.nama}\`, perbaiki penyebabnya, baru pasang lagi bila perlu.`)); } catch { /* lanjut */ } }
  // angka tersimpan sebagai teks di sumber
  const sudahDiubah = st.fungsi.some((f) => ['VALUE', 'NUMBERVALUE', 'LEFT', 'MID', 'RIGHT', 'TRIM', 'LEN', 'SUBSTITUTE', 'COUNTA'].includes(f));
  if (!sudahDiubah && typeof harap === 'number') for (const r of rj) if ((r.a.b2 - r.a.b1 + 1) * (r.a.k2 - r.a.k1 + 1) <= 5000) for (const q of titik(r.a)) { const w = r.l.nilai(q.b, q.k); if (typeof w === 'string' && w.trim() && (teksKeAngka(w) !== null || /^\s*rp\s*[\d.]+\s*$/i.test(w)) && typeof d.acuan?.mesin.cariLembar(r.l.nama)?.nilai(q.b, q.k) === 'number') return j('tipe-teks', `\`${alamat(q.b, q.k)}\` berisi ${katakan(w)} sebagai teks, jadi tidak ikut dihitung di \`${n}\`. Ubah isinya menjadi angka.`, sebut(r.l, q)); }
  if (!ac) return null;
  const ma = d.acuan!.mesin, sa = struktur(ma, ac.l, ac.r.b, ac.r.k, ac.ast), F = (x: string[]): Set<string> => new Set(x), B = (samar: 'tidak' | 'banding' | 'op'): boolean => bentuk(m, l, ru.b, ru.k, ast, samar) === bentuk(ma, ac.l, ac.r.b, ac.r.k, ac.ast, samar);
  const refAc = rujukanSimpul(ma, ac.l, ac.r.b, ac.r.k, ac.ast), kena = (r: Rujuk[], lm: string, q: P): boolean => r.some((x) => x.l.nama === lm && didalam(x.a, q.b, q.k));
  // urutan & keunikan hasil larik
  if (d.a.b2 > d.a.b1 || ru.tumpah || l.areaTumpah.size) {
    const at = titik(d.a), isi = at.map((q) => keTeks(l.nilai(q.b, q.k))), mau = d.h.flat().map((x) => (x === null ? '' : typeof x === 'object' ? x.galat : keTeks(x)));
    if (at.length > 1 && !d.lebih.length && urutSama(isi, mau)) return j('urutan', `Isi daftarnya sudah lengkap, tetapi urutannya belum. ${kt(l.nilai(d.a.b1, d.a.k1))} muncul paling atas. Periksa urutan yang diminta, lalu bungkus atau atur hasilnya.`, sebut(l, d.a));
    const x = l.areaTumpah.get(ru.b * 16384 + ru.k); if (x && (d.lebih.length || new Set(isi.filter(Boolean)).size < isi.filter(Boolean).length)) { const semua = titik(x).map((q) => keTeks(l.nilai(q.b, q.k))), ganda = semua.find((w, i) => semua.indexOf(w) !== i); if (ganda !== undefined && x.k1 === x.k2 && sa.fungsi.includes('UNIQUE') && !st.fungsi.includes('UNIQUE')) return j('fungsi-salah', `“${ganda}” muncul lebih dari sekali di hasil \`${namaArea(x)}\`. Buang dulu isian yang berulang.`, sebut(l, x)); if (d.lebih.length) return j('syarat-kurang', `Hasilnya memanjang sampai \`${namaArea(x)}\`, lebih banyak dari yang seharusnya. Periksa baris mana yang semestinya tidak ikut.`, sebut(l, d.lebih[0]!)); }
  }
  // pembanding saja yang berbeda
  if (!B('tidak') && B('banding')) { const a = banding(ast), z = banding(ac.ast), i = a.findIndex((x, q) => x !== z[q]); if (i >= 0) { const x = a[i]!, y = z[i]!; if (x[0] === y[0] && x !== '<>' && y !== '<>') return j('batas-inklusif', awali(`Rumus di \`${n}\` memakai tanda \`${x}\` dan hasilnya ${kt(v)}. Coba nilai yang tepat di batas: seharusnya ikut masuk atau tidak? Sesuaikan tandanya.`)); return j('operator-salah', awali(`Tanda \`${x}\` di \`${n}\` memilih arah yang berbeda dari permintaan. Baca syaratnya pelan-pelan, lalu periksa arah tandanya.`)); } }
  // AND/OR
  const dan = F(st.fungsi), danA = F(sa.fungsi); if ((dan.has('OR') && !danA.has('OR') && danA.has('AND')) || (dan.has('AND') && !danA.has('AND') && danA.has('OR'))) return j('syarat-salah', awali(dan.has('OR') ? `\`OR\` di \`${n}\` sudah puas bila salah satu syarat benar, jadi hasilnya ${kt(v)}. Apakah semua syarat harus terpenuhi bersamaan?` : `\`AND\` di \`${n}\` menuntut semua syarat benar, jadi hasilnya ${kt(v)}. Apakah cukup salah satu saja?`));
  // argumen tertukar
  for (const x of [...dan]) { const u = cari(ast, [x]), z = cari(ac.ast, [x]); if (!u || !z || u.arg.length < 2 || u.arg.length !== z.arg.length) continue; const bu = u.arg.map((q) => bentuk(m, l, ru.b, ru.k, q)), bz = z.arg.map((q) => bentuk(ma, ac.l, ac.r.b, ac.r.k, q)); if (JSON.stringify(bu) !== JSON.stringify(bz) && urutSama(bu, bz) && !AGREGAT.includes(x)) return j('argumen-tertukar', awali(x === 'IF' ? `Hasil untuk “benar” dan “salah” di \`IF\` pada \`${n}\` tertukar. Bagian kedua dipakai saat syarat terpenuhi. Periksa letaknya.` : `Bagian di dalam \`${x}\` pada \`${n}\` sudah lengkap, tetapi urutannya tertukar. ${/IFS$/.test(x) && x !== 'IFS' && x !== 'COUNTIFS' ? 'Fungsi berakhiran IFS meminta area angkanya lebih dulu.' : /IF$/.test(x) ? 'Fungsi ini meminta area syarat, lalu syaratnya, baru area angka.' : 'Lihat petunjuk argumen yang muncul saat mengetik.'}`)); }
  const uS = cari(ast, BERSYARAT), zS = cari(ac.ast, BERSYARAT);
  if (uS && zS && /^(SUM|AVERAGE)IFS$/.test(uS.nama) && uS.arg[0] && zS.arg.length) { const r = rujukanSimpul(m, l, ru.b, ru.k, uS.arg[0]); const teks = r[0] && titik(r[0].a).slice(0, 200).every((q) => typeof r[0]!.l.nilai(q.b, q.k) !== 'number'); if (teks) return j('argumen-tertukar', awali(`\`${uS.nama}\` di \`${n}\` meminta area angka paling depan, tetapi bagian pertamanya \`${namaArea(r[0]!.a)}\` tidak berisi angka. Pindahkan area angka ke depan.`), sebut(r[0]!.l, r[0]!.a)); }
  // jumlah syarat
  const syarat = (x: Simpul): number => { let o = 0; telusuri(x, (q) => { if (q.j !== 'fungsi') return; if (/^(SUM|AVERAGE|COUNT)IF$/.test(q.nama)) o++; else if (/^(SUM|AVERAGE|MIN|MAX)IFS$/.test(q.nama)) o += Math.floor((q.arg.length - 1) / 2); else if (q.nama === 'COUNTIFS') o += Math.floor(q.arg.length / 2); }); return o; };
  if (zS && syarat(ast) < syarat(ac.ast)) { const kolom = refAc.filter((r) => !rj.some((x) => sebut(x.l, x.a) === sebut(r.l, r.a)))[0], nU = uS?.nama ?? st.fungsi.find((f) => ARTI[f]); return j('syarat-kurang', awali(`${nU && ARTI[nU] ? `\`${nU}\` di \`${n}\` ${ARTI[nU]}` : `Rumus di \`${n}\` belum menyaring baris`}, sehingga ada baris yang seharusnya tidak ikut. ${kolom ? `Perhatikan kolom yang disorot, lalu tambahkan syaratnya.` : 'Batasi baris yang dihitung dengan syarat.'}`), kolom ? sebut(l === ac.l ? kolom.l : s.mesin.cariLembar(kolom.l.nama) ?? kolom.l, kolom.a) : undefined); }
  // pencarian kira-kira
  const lu = cari(ast, ['VLOOKUP', 'HLOOKUP', 'MATCH', 'XLOOKUP', 'XMATCH']), nol = (x: Simpul | null | undefined): boolean => x !== undefined && (x === null || (x.j === 'angka' && x.v === 0) || (x.j === 'logika' && !x.v));
  if (lu) { const kira = lu.nama === 'MATCH' ? !nol(lu.arg[2]) : lu.nama === 'VLOOKUP' || lu.nama === 'HLOOKUP' ? !nol(lu.arg[3]) : lu.nama === 'XLOOKUP' ? lu.arg[4] !== undefined && !nol(lu.arg[4]) : lu.arg[2] !== undefined && !nol(lu.arg[2]); const z = cari(ac.ast, [lu.nama]); const kiraA = z ? (z.nama === 'MATCH' ? !nol(z.arg[2]) : z.nama === 'VLOOKUP' || z.nama === 'HLOOKUP' ? !nol(z.arg[3]) : false) : false; if (kira && !kiraA) return j('pencarian-kira', awali(`\`${lu.nama}\` di \`${n}\` memakai pencarian kira-kira, sehingga bisa mengambil baris tetangga (${kt(v)}). Minta kecocokan persis lewat bagian terakhirnya.`)); }
  // kosong dibanding nol
  if (dan.has('AVERAGE') !== danA.has('AVERAGE') && danA.has('AVERAGE') && st.op.includes('/')) { const q = refAc.flatMap((r) => titik(r.a).filter((x) => r.l.nilai(x.b, x.k) === null).map((x) => ({ ...x, l: r.l })))[0]; if (q) return j('kosong-vs-nol', awali(`\`${alamat(q.b, q.k)}\` kosong karena belum dicatat, tetapi rumus di \`${n}\` tetap ikut membaginya. Bagilah hanya dengan banyaknya nilai yang tercatat.`), sebut(l, q)); }
  if (['COUNT', 'COUNTA'].some((x) => dan.has(x) && !danA.has(x)) && ['COUNT', 'COUNTA'].some((x) => danA.has(x))) return j('fungsi-salah', awali(`\`${dan.has('COUNTA') ? 'COUNTA' : 'COUNT'}\` di \`${n}\` ${ARTI[dan.has('COUNTA') ? 'COUNTA' : 'COUNT']}. Hasilnya ${kt(v)}. Apakah itu yang ingin dihitung?`));
  // fungsi agregat keliru sebelum rentang
  const agU = st.fungsi.filter((f) => AGREGAT.includes(f)), agA = sa.fungsi.filter((f) => AGREGAT.includes(f)); if (agU.length && agA.length && !agU.some((f) => agA.includes(f)) && !(agU.includes('SUM') && st.op.includes('/'))) return j('fungsi-salah', awali(`\`${agU[0]}\` di \`${n}\` ${ARTI[agU[0]!] ?? 'menghitung hal lain'}, hasilnya ${kt(v)}. Baca lagi pertanyaannya: apa yang dicari?`));
  // cakupan rentang
  const bermakna = (r: Rujuk[]): (P & { l: LembarKerja })[] => r.flatMap((x) => ((x.a.b2 - x.a.b1 + 1) * (x.a.k2 - x.a.k1 + 1) <= 20000 ? titik(x.a) : []).filter((q) => x.l.nilai(q.b, q.k) !== null).map((q) => ({ ...q, l: x.l }))); const punyaRentang = refAc.some((r) => r.a.b1 !== r.a.b2 || r.a.k1 !== r.a.k2);
  if (punyaRentang) {
    const kurang = bermakna(refAc).filter((q) => !kena(rj, q.l.nama, q)), lebih = bermakna(rj).filter((q) => !kena(refAc, q.l.nama, q) && typeof q.l.nilai(q.b, q.k) === 'number'); const L = (x: LembarKerja): LembarKerja => m.cariLembar(x.nama) ?? x;
    if (kurang.length && kurang.length < bermakna(refAc).length && !lebih.length) return j('rentang-kurang', `${daftar(rapatkan(kurang))} belum ikut dihitung di \`${n}\`. Periksa ujung awal dan ujung akhir rentangnya.`, sebut(L(kurang[0]!.l), { b1: Math.min(...kurang.map((q) => q.b)), b2: Math.max(...kurang.map((q) => q.b)), k1: Math.min(...kurang.map((q) => q.k)), k2: Math.max(...kurang.map((q) => q.k)) }));
    if (lebih.length && !kurang.length) { const q = lebih.find((x) => jenisIsi(x.l, x.b, x.k) === 'rumus' || /total|jumlah/i.test([...Array(x.k).keys()].map((i) => keTeks(x.l.nilai(x.b, i))).join(' '))); if (q) return j('total-ikut', `\`${alamat(q.b, q.k)}\` sudah berisi total, tetapi ikut dihitung lagi di \`${n}\`. Hentikan rentang sebelum baris total.`, sebut(q.l, q)); return j('rentang-lebih', `Rentang di \`${n}\` ikut mengambil ${daftar(rapatkan(lebih))} yang tidak termasuk. Persempit rentangnya.`, sebut(lebih[0]!.l, lebih[0]!)); }
    if (kurang.length && lebih.length) return j('referensi-salah', `Rumus di \`${n}\` membaca ${daftar([...new Set(rj.map((r) => namaArea(r.a)))])}, dan sebagian bukan data yang diminta. Cocokkan huruf kolom dengan judulnya.`, sebut(rj[0]!.l, rj[0]!.a));
  }
  // bagian teks
  if (typeof harap === 'string' && typeof v === 'string') {
    if (v !== harap && v.replace(/\s+/g, '') === harap.replace(/\s+/g, '')) return j('spasi', awali(`hasil di \`${n}\` adalah ${kt(v)}. Hurufnya sudah tepat, tetapi spasinya belum. Sisakan tepat satu spasi di antara kata.`.replace(/^h/, 'H')));
    if (['LEFT', 'RIGHT', 'MID', 'FIND', 'SEARCH'].some((x) => dan.has(x)) && ['LEFT', 'RIGHT', 'MID', 'TEXTBEFORE', 'TEXTAFTER', 'TEXTSPLIT'].some((x) => danA.has(x))) return j('posisi-karakter', awali(`Potongan di \`${n}\` menjadi ${kt(v)}. Hitung lagi posisi awal dan banyak hurufnya. Tanda hubung dan spasi juga dihitung satu.`));
    if (v.toLowerCase() === harap.toLowerCase()) return j('fungsi-salah', awali(`Hurufnya di \`${n}\` sudah tepat, tetapi besar-kecilnya belum: ${kt(v)}. Pilih fungsi yang mengatur bentuk huruf.`));
  }
  if (typeof v !== typeof harap && harap !== null && typeof harap !== 'object') return j(typeof harap === 'string' && keTeks(v) === harap.replace(/^0+/, '') || typeof harap !== 'string' ? 'tipe-salah' : 'nilai-salah', awali(`Hasil di \`${n}\` bertipe ${typeof v === 'number' ? 'angka' : typeof v === 'boolean' ? 'benar/salah' : 'teks'} (${kt(v)}), sedangkan yang diminta ${typeof harap === 'number' ? 'angka' : typeof harap === 'boolean' ? 'benar/salah' : 'teks'}. ${typeof harap === 'number' ? 'Lepas tanda kutip atau ubah hasilnya menjadi angka.' : 'Periksa bagian yang menentukan bentuk hasilnya.'}`));
  // angka masukan ditulis langsung
  for (const r of refAc) if (r.a.b1 === r.a.b2 && r.a.k1 === r.a.k2 && !kena(rj, r.l.nama, { b: r.a.b1, k: r.a.k1 })) { const l0 = k.awal.mesin.cariLembar(r.l.nama), w = l0?.nilai(r.a.b1, r.a.k1), angka = [...st.angka, ...st.angka.map((x) => x / 100)]; if (typeof w === 'number' && angka.some((x) => sama(x, w))) return j('nilai-tempel', `Angka ${katakan(w, selDi(l0!, r.a.b1, r.a.k1)?.g?.fmt, k.r)} ditulis langsung di rumus \`${n}\`, padahal ada di \`${namaArea(r.a)}\`. Tunjuk selnya supaya hasil ikut berubah.`, sebut(m.cariLembar(r.l.nama) ?? r.l, r.a)); }
  // aritmetika
  const opU = st.op.filter((x) => /[-+*/^]/.test(x)), opA = sa.op.filter((x) => /[-+*/^]/.test(x));
  if (urutSama(st.ref, sa.ref) && urutSama(st.fungsi, sa.fungsi) && (opU.length || opA.length)) {
    if (urutSama(opU, opA)) return j('urutan-operasi', awali(`Bahan rumus di \`${n}\` sudah lengkap, tetapi urutan hitungnya berbeda sehingga hasilnya ${kt(v)}. Kali dan bagi dikerjakan lebih dulu, kecuali ada kurung. Bagian mana yang seharusnya dihitung bersama?`));
    return j('operator-salah', awali(`Rumus di \`${n}\` memakai tanda ${daftar(opU.filter((x) => !opA.includes(x)).length ? opU.filter((x) => !opA.includes(x)) : opU)}. Pikirkan lagi: nilainya harus ditambah, dikurangi, dikali, atau dibagi?`));
  }
  if (typeof v === 'number' && typeof harap === 'number' && v !== harap && Math.abs(v - harap) < 1 && sa.fungsi.some((f) => /^(ROUND|INT|TRUNC|CEILING|FLOOR|MROUND)/.test(f))) return j('nilai-salah', awali(`Hasil di \`${n}\` (${kt(v)}) hampir tepat. Bedanya ada di pembulatan. Periksa berapa angka di belakang koma yang diminta.`));
  if (TANGGAL.some((x) => danA.has(x))) return j('tanggal-salah', awali(`Perhitungan tanggal di \`${n}\` menghasilkan ${kt(v)}. Periksa apakah hari pertama, akhir pekan, atau hari libur ikut dihitung.`));
  const asing = rj.find((r) => !refAc.some((x) => x.l.nama === r.l.nama && r.a.b1 <= x.a.b2 && r.a.b2 >= x.a.b1 && r.a.k1 <= x.a.k2 && r.a.k2 >= x.a.k1)); if (asing) { const w = asing.l.nilai(asing.a.b1, asing.a.k1); return j('referensi-salah', `Rumus di \`${n}\` membaca \`${namaArea(asing.a)}\`${asing.a.b1 === asing.a.b2 && asing.a.k1 === asing.a.k2 ? ` yang berisi ${katakan(w, selDi(asing.l, asing.a.b1, asing.a.k1)?.g?.fmt, k.r)}` : ''}. Apakah itu data yang diminta? Cocokkan dengan judul kolom dan barisnya.`, sebut(asing.l, asing.a)); }
  const beda = st.fungsi.find((f) => !danA.has(f) && ARTI[f]); if (beda) return j('fungsi-salah', awali(`\`${beda}\` di \`${n}\` ${ARTI[beda]}, hasilnya ${kt(v)}. Apakah itu yang diminta?`));
  if (st.ref.length < sa.ref.length) { const r = refAc.find((x) => !kena(rj, x.l.nama, { b: x.a.b1, k: x.a.k1 })); if (r) return j('referensi-salah', `Rumus di \`${n}\` belum memakai semua data yang dibutuhkan. Perhatikan sel yang disorot: apa perannya dalam hitungan?`, sebut(m.cariLembar(r.l.nama) ?? r.l, r.a)); }
  return null;
}
