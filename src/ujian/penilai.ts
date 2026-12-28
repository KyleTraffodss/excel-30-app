/** Penilai ujian akhir: rubrik 100 poin MASTER §6. Semua uji ketahanan berjalan pada salinan. */
import { wajibTitik } from '@/inti/alamat';
import type { LembarKerja } from '@/inti/mesin';
import type { BukuJSON } from '@/inti/model';
import { apakahGalat, keJSON, keTeks, type Nilai } from '@/inti/nilai';
import { Sesi } from '@/inti/sesi';
import type { BidangUjian, ButirNilai, HasilUjian, VarianUjian } from '@/kontrak/ujian';
import { hitungUlang, jangkauan, sama, selDi } from '@/penilai/alat';
import { bacaSumber, segar } from '@/penilai/pivot';
import { bacaProduk, bacaTransaksi, hitungAcuan, margin, type AcuanUjian, type BarisProduk, type BarisTransaksi, type Pasangan } from './acuan';
import { BULAN_UJIAN, bukuUjian, JAWAB, LEMBAR_UJIAN, PANDUAN, SKU_UJI } from './templat';

export const BOBOT: Record<BidangUjian, number> = { formula: 25, pembersihan: 15, lookup: 15, analisis: 15, dashboard: 15, ketahanan: 10, kerapian: 5 };
export const NAMA_BIDANG: Record<BidangUjian, string> = { formula: 'Formula', pembersihan: 'Pembersihan', lookup: 'Pencarian', analisis: 'Analisis', dashboard: 'Dashboard', ketahanan: 'Ketahanan', kerapian: 'Kerapian' };
const INTI: BidangUjian[] = ['formula', 'pembersihan', 'lookup', 'ketahanan'];
const REMEDIAL: Record<BidangUjian, string[]> = { formula: ['h05-p4', 'h11-p3', 'h14-p4'], pembersihan: ['h16-p1', 'h16-p5', 'h21-p5'], lookup: ['h18-p4', 'h19-p1', 'h19-p4'], analisis: ['h11-p5', 'h28-p5'], dashboard: ['h25-p2', 'h26-p1', 'h26-p5'], ketahanan: ['h07-p5', 'h25-p5', 'h27-p5'], kerapian: ['h27-p3', 'h28-p1'] };
export interface Serahan { percobaan: string; varian: VarianUjian; buku: BukuJSON; memo: string; sumber: 'simulator' | 'xlsx' }
export interface OpsiNilai { mode: 'resmi' | 'mandiri'; /** ringkasan kunci terpisah milik server; bila ada, wajib cocok dengan hitungan sumber */ kunci?: Pick<AcuanUjian, 'omzet' | 'laba' | 'valid' | 'terbaik'> }

const J = 'Jawaban';
const adaRumus = (s: Sesi, a: string): boolean => { const l = s.mesin.cariLembar(J); if (!l) return false; const t = wajibTitik(a); if (!selDi(l, t.b, t.k)?.f && !l.tumpah.size) return false; return jangkauan(s, l, t.b, t.k, () => false).rujuk.length > 0; };
const isi = (s: Sesi, a: string): Nilai => (s.mesin.cariLembar(J) ? s.nilai(a, J) : null);
const cocok = (s: Sesi, a: string, h: number | string | null, tol = 1e-6): boolean => (h === null ? !apakahGalat(isi(s, a)) && typeof isi(s, a) !== 'number' : typeof h === 'string' ? keTeks(isi(s, a)).trim().toLowerCase() === h.toLowerCase() : sama(isi(s, a), h, { toleransi: tol }));
const TOL_MARGIN = 0.00051;
function segarkanSemua(s: Sesi): void {
  const a = s.aktif; s.jalankan({ t: 'segarkan' }); s.aktif = a;
  for (const l of s.mesin.lembar) if (l.meta.pivot.some((p) => !segar(s, p, l))) l.meta = { ...l.meta, pivot: l.meta.pivot.map((p) => { const t = bacaSumber(s, p, l); return t ? { ...p, tembolok: t } : p; }) };
  hitungUlang(s);
}
interface Uji { s: Sesi; h: AcuanUjian }
/** Salinan dengan perubahan sumber, beserta hitungan acuan setelah perubahan yang sama. */
function ubahSumber(s: Sesi, trx: BarisTransaksi[], produk: BarisProduk[], u: { qty?: { ke: number; jadi: number | null }[]; acak?: boolean }): Uji | null {
  const c = s.salinan(), t = trx.map((x) => ({ ...x })), lt = c.mesin.cariLembar('transaksi'), lp = c.mesin.cariLembar('produk'); if (!lt || !lp) return null;
  for (const q of u.qty ?? []) { const x = t[q.ke]!; x.qty = q.jadi; let sisa = trx.slice(0, q.ke).filter((y) => y.id === x.id).length, baris = -1; for (let b = 1; b <= lt.maksB; b++) if (lt.nilai(b, 0) === x.id && sisa-- === 0) { baris = b; break; } if (baris < 0) return null; c.tulis(lt, baris, 4, { v: q.jadi }); }
  if (u.acak) { const n = produk.length, isi2 = Array.from({ length: n }, (_, i) => [0, 1, 2, 3].map((k) => selDi(lp, i + 1, k)?.v ?? null)); isi2.forEach((r, i) => r.forEach((v, k) => c.tulis(lp, n - i, k, { v }))); }
  hitungUlang(c); segarkanSemua(c); return { s: c, h: hitungAcuan(t, produk) };
}
const barisCabang = (s: Sesi): Map<string, number> => { const m = new Map<string, number>(); for (let i = 0; i < JAWAB.cabang.banyak; i++) { const v = isi(s, `A${JAWAB.cabang.awal + i}`); if (typeof v === 'string' && v !== '' && !m.has(v)) m.set(v, JAWAB.cabang.awal + i); } return m; };
/** Banyaknya pasangan kelompok yang tepat pada kolom 0 omzet, 1 laba, atau 2 margin. */
function tepatKelompok(s: Sesi, h: Record<string, Pasangan>, baris: (n: string) => number | undefined, kolom: 0 | 1 | 2): number {
  return Object.entries(h).filter(([n, p]) => { const b = baris(n); if (b === undefined) return false; const a = `${'BCD'[kolom]}${b}`; return adaRumus(s, a) && cocok(s, a, kolom === 2 ? margin(p) : p[kolom]!, kolom === 2 ? TOL_MARGIN : 1e-6); }).length;
}
const barisBulan = (n: string): number | undefined => { const i = BULAN_UJIAN.indexOf(n); return i < 0 ? undefined : JAWAB.bulan.awal + i; };
const bagi = (maks: number, n: number, dari: number): number => (dari ? Math.floor((maks * n) / dari) : 0);
const POLA_ALASAN = { sku: /sku|kode|produk|master|terdaftar|dikenal/i, kuantitas: /qty|kuantitas|jumlah|unit|kosong|nol|negatif|pecahan|bulat/i, konflik: /konflik|beda|ganda|berbeda/i };

export function nilaiUjian(x: Serahan, sumber: { produk: string; transaksi: string }, o: OpsiNilai): HasilUjian {
  const trx = bacaTransaksi(sumber.transaksi), produk = bacaProduk(sumber.produk), h = hitungAcuan(trx, produk);
  if (o.kunci && (o.kunci.omzet !== h.omzet || o.kunci.laba !== h.laba || o.kunci.valid !== h.valid || o.kunci.terbaik !== h.terbaik)) throw new Error('Kunci dan data sumber ujian tidak cocok. Penilaian dihentikan.');
  const s = new Sesi(x.buku); const asli = new Sesi(bukuUjian(sumber.produk, sumber.transaksi, x.varian)); segarkanSemua(s); const B: ButirNilai[] = []; const awal = new Sesi(x.buku);
  const tambah = (id: string, bidang: BidangUjian, uraian: string, maks: number, poin: number | null, bukti: string): void => { B.push({ id, bidang, uraian, maks, poin: poin === null ? null : Math.max(0, Math.min(maks, Math.round(poin * 100) / 100)), cara: poin === null ? 'manual' : 'otomatis', bukti }); };
  const siap = (a: string): string => { const v = isi(s, a); return v === null ? `Jawaban!${a} masih kosong.` : apakahGalat(v) ? `Jawaban!${a} menampilkan ${v.kode}.` : !adaRumus(s, a) ? `Jawaban!${a} diketik langsung, bukan rumus yang menaut ke data.` : `Jawaban!${a} belum cocok dengan data sumber.`; };
  const cb = barisCabang(s), nc = Object.keys(h.cabang).length, dapat = (a: string, n: number | string, t = 1e-6): boolean => adaRumus(s, a) && cocok(s, a, n, t);
  // ---------- uji ketahanan ----------
  const hitungId = new Map<string, number>(); trx.forEach((t) => hitungId.set(t.id, (hitungId.get(t.id) ?? 0) + 1)); const ditahan = new Set(h.karantina.map((q) => q.id)); const iValid = trx.map((t, i) => ({ t, i })).filter(({ t }) => hitungId.get(t.id) === 1 && !ditahan.has(t.id)); const iGanda = trx.findIndex((t) => hitungId.get(t.id)! > 1 && !ditahan.has(t.id));
  const pilih = iValid[Math.floor(iValid.length / 2)]!, lain = iValid[Math.floor(iValid.length / 3)]!; const naik = { ke: pilih.i, jadi: (pilih.t.qty as number) + 7 };
  const koreksi = ubahSumber(s, trx, produk, { qty: [naik] }), acak = ubahSumber(s, trx, produk, { acak: true, qty: [naik] }), tahan = ubahSumber(s, trx, produk, { qty: [{ ke: lain.i, jadi: null }] }), konflik = iGanda < 0 ? null : ubahSumber(s, trx, produk, { qty: [{ ke: iGanda, jadi: (trx[iGanda]!.qty as number) + 5 }] }), nol = ubahSumber(s, trx, produk, { qty: trx.map((_, ke) => ({ ke, jadi: 0 })) });
  // ---------- formula 25 ----------
  const nO = tepatKelompok(s, h.cabang, (n) => cb.get(n), 0), nL = tepatKelompok(s, h.cabang, (n) => cb.get(n), 1), nM = tepatKelompok(s, h.cabang, (n) => cb.get(n), 2) + tepatKelompok(s, h.bulan, barisBulan, 2), totalO = dapat(JAWAB.omzet, h.omzet), totalL = dapat(JAWAB.laba, h.laba), totalM = dapat(JAWAB.margin, h.laba / h.omzet, TOL_MARGIN);
  tambah('f-omzet', 'formula', 'Omzet total dan per cabang', 8, (totalO ? 5 : 0) + bagi(3, nO, nc), totalO ? `Total tepat. ${nO} dari ${nc} cabang tepat.` : siap(JAWAB.omzet));
  tambah('f-laba', 'formula', 'Laba kotor total dan per cabang', 9, (totalL ? 5 : 0) + bagi(4, nL, nc), totalL ? `Total tepat. ${nL} dari ${nc} cabang tepat.` : siap(JAWAB.laba));
  const aman = !!nol && !apakahGalat(isi(nol.s, JAWAB.margin)); const kM = nc + Object.keys(h.bulan).length;
  tambah('f-margin', 'formula', 'Margin gabungan (total laba dibagi total omzet) dan pembagi nol', 8, (totalM ? 4 : 0) + bagi(2, nM, kM) + (totalM && aman ? 2 : 0), !totalM ? siap(JAWAB.margin) : aman ? `Total tepat, ${nM} dari ${kM} kelompok tepat, dan pembagi nol sudah ditangani.` : `Total tepat dan ${nM} dari ${kM} kelompok tepat. Saat semua kuantitas dijadikan nol di salinan, margin menjadi ${keTeks(isi(nol?.s ?? s, JAWAB.margin))}.`);
  // ---------- pembersihan 15 ----------
  const dM = dapat(JAWAB.mentah, h.mentah), dS = dapat(JAWAB.salinan, h.duplikat), dK = dapat(JAWAB.konflik, h.konflik.length) && !!konflik && cocok(konflik.s, JAWAB.konflik, konflik.h.konflik.length);
  tambah('p-duplikat', 'pembersihan', 'Salinan dibuang sekali dan dicatat; konflik ID ditandai', 5, (dM ? 1 : 0) + (dS ? 2 : 0) + (dK ? 2 : 0), [dM ? '' : siap(JAWAB.mentah), dS ? 'Jumlah salinan tepat.' : siap(JAWAB.salinan), dK ? 'ID yang isinya berbeda ikut ditandai.' : 'Saat isi salah satu salinan diubah, ID itu belum muncul sebagai konflik.'].filter(Boolean).join(' '));
  const namaTepat = Object.keys(h.cabang).filter((n) => cb.has(n)).length; const rapi = namaTepat === nc && nO === nc; tambah('p-normal', 'pembersihan', 'Spasi dan huruf besar-kecil dirapikan', 4, bagi(2, namaTepat, nc) + (rapi ? 2 : 0), rapi ? 'Nama cabang rapi dan seluruh barisnya ikut terhitung.' : `${namaTepat} dari ${nc} nama cabang sudah rapi. Baris yang spasinya berbeda perlu ikut kelompok yang sama.`);
  const lk = s.mesin.cariLembar('Pengecualian'); const tahanan = bacaTahanan(lk); const benarId = h.karantina.filter((q) => tahanan.has(q.id)).length, asing = [...tahanan.keys()].filter((q) => !ditahan.has(q)).length, benarAlasan = h.karantina.filter((q) => q.alasan.some((a) => POLA_ALASAN[a].test(tahanan.get(q.id) ?? ''))).length, nk = h.karantina.length;
  tambah('p-kecuali', 'pembersihan', 'Daftar pengecualian lengkap dengan alasannya', 6, bagi(4, Math.max(0, benarId - asing), nk) + bagi(2, benarAlasan, nk), `${tahanan.size} ID tercatat${asing ? `, ${asing} di antaranya tidak perlu ditahan` : ''}${benarId < nk ? ', dan masih ada yang belum tercatat' : ''}. ${benarAlasan === nk ? 'Alasannya sesuai.' : 'Sebagian alasan belum ada atau belum sesuai.'}`);
  // ---------- lookup 15 ----------
  const cari = (q: Uji, ke: number): boolean => { const sku = SKU_UJI[ke]!, p = produk.find((y) => y.sku === sku), b = JAWAB.cari.awal + ke; if (p) return adaRumus(q.s, `B${b}`) && adaRumus(q.s, `C${b}`) && cocok(q.s, `B${b}`, p.harga) && cocok(q.s, `C${b}`, p.modal); return ['B', 'C'].every((k) => adaRumus(q.s, `${k}${b}`) && isi(q.s, `${k}${b}`) !== null && cocok(q.s, `${k}${b}`, null)); };
  const kini: Uji = { s, h }, dikenal = [0, 1], lk1 = dikenal.filter((i) => cari(kini, i)).length, lk2 = acak ? dikenal.filter((i) => cari(acak, i)).length : 0, utuh = !!acak && totalO && totalL && cocok(acak.s, JAWAB.omzet, acak.h.omzet) && cocok(acak.s, JAWAB.laba, acak.h.laba);
  tambah('l-persis', 'lookup', 'Pencarian persis tetap benar setelah produk diacak', 10, lk1 * 2 + (lk1 === 2 ? lk2 : 0) + (utuh ? 4 : 0), !utuh ? 'Setelah urutan produk diacak di salinan, omzet atau laba tidak lagi sesuai.' : lk1 < 2 ? `Tabel uji pencarian di Jawaban!A${JAWAB.cari.awal} belum lengkap atau belum memakai rumus.` : 'Tetap benar setelah urutan produk diacak.');
  const sA = cari(kini, 2), skuDitahan = h.karantina.filter((q) => q.alasan.includes('sku')), sT = skuDitahan.every((q) => tahanan.has(q.id)); tambah('l-asing', 'lookup', 'SKU yang tidak terdaftar ditangani tanpa menebak harga', 5, (sA ? 3 : 0) + (sT ? 2 : 0), `${sA ? 'SKU asing menampilkan keterangan.' : `Baris uji SKU asing (Jawaban!B${JAWAB.cari.awal + 2}) masih kosong, galat, atau berisi angka.`} ${sT ? 'Semua SKU asing sudah ditahan.' : 'Ada SKU asing yang belum ditahan.'}`);
  // ---------- analisis 15 ----------
  const nB = tepatKelompok(s, h.bulan, barisBulan, 0) + tepatKelompok(s, h.bulan, barisBulan, 1), kB = Object.keys(h.bulan).length * 2; tambah('a-bulan', 'analisis', 'Omzet dan laba kotor per bulan', 5, bagi(5, nB, kB), `${nB} dari ${kB} angka bulanan tepat.`);
  const tb = dapat(JAWAB.terbaik, h.terbaik); tambah('a-terbaik', 'analisis', 'Cabang dengan laba kotor tertinggi', 4, tb ? 4 : 0, tb ? 'Cabang tepat dan berasal dari rumus.' : siap(JAWAB.terbaik));
  tambah('a-rekomendasi', 'analisis', 'Dua rekomendasi berbasis angka beserta batas penafsirannya', 6, x.memo.trim() ? null : 0, x.memo.trim() ? 'Menunggu tinjauan penilai manusia atas memo.' : 'Memo belum diisi.');
  // ---------- dashboard 15 ----------
  const pv = s.mesin.lembar.flatMap((l) => l.meta.pivot.map((p) => ({ p, l }))), gr = s.mesin.lembar.flatMap((l) => l.meta.grafik), sl = s.mesin.lembar.flatMap((l) => l.meta.slicer), daftarSyarat = s.mesin.lembar.flatMap((l) => (l.meta.filter ? [l.meta.filter] : []));
  if (x.sumber === 'xlsx') { tambah('d-pivot', 'dashboard', 'PivotTable dan tren bulanan', 5, null, 'Pivot dan grafik dari berkas XLSX diperiksa penilai di Excel.'); tambah('d-filter', 'dashboard', 'Kontrol saringan dan cara mengosongkannya', 5, null, 'Slicer atau saringan dari berkas XLSX diperiksa penilai di Excel.'); } else {
    const p1 = pv.some(({ p }) => (p.baris.length || p.kolom.length) && p.nilai.length && !!p.tembolok?.data.length), g1 = gr.some((g) => ['garis', 'kolom', 'kombinasi', 'area'].includes(g.jenis) && (g.pivot || g.seri.length)); tambah('d-pivot', 'dashboard', 'PivotTable dan tren bulanan', 5, (p1 ? 3 : 0) + (g1 ? 2 : 0), `${p1 ? 'Pivot tersedia.' : 'Pivot belum ada atau belum berisi data.'} ${g1 ? 'Grafik tren tersedia.' : 'Grafik tren bulanan belum ada.'}`);
    const kontrol = sl.some((q) => q.pivot.length || q.tabel) || pv.some(({ p }) => Object.keys(p.saring).length) || daftarSyarat.length > 0, bersih = !sl.some((q) => q.pilih) && !pv.some(({ p }) => Object.keys(p.saring).length) && !daftarSyarat.some((f) => Object.keys(f.syarat).length); tambah('d-filter', 'dashboard', 'Kontrol saringan dan cara mengosongkannya', 5, kontrol ? 3 + (bersih ? 2 : 0) : 0, !kontrol ? 'Belum ada slicer atau saringan.' : bersih ? 'Saringan tersedia dan diserahkan dalam keadaan kosong.' : 'Saringan masih aktif saat diserahkan, sehingga pembaca tidak melihat semua data.');
  }
  tambah('d-visual', 'dashboard', 'Label dan pilihan visual', 5, gr.length || x.sumber === 'xlsx' ? null : 0, gr.length || x.sumber === 'xlsx' ? 'Menunggu tinjauan penilai manusia atas tampilan.' : 'Belum ada grafik untuk dinilai.');
  // ---------- ketahanan 10 ----------
  const kO = !!koreksi && totalO && cocok(koreksi.s, JAWAB.omzet, koreksi.h.omzet), kL = !!koreksi && totalL && cocok(koreksi.s, JAWAB.laba, koreksi.h.laba), kC = !!koreksi && tepatKelompok(koreksi.s, koreksi.h.cabang, (n) => barisCabang(koreksi.s).get(n), 0) === nc;
  tambah('k-koreksi', 'ketahanan', 'Laporan ikut berubah saat satu kuantitas dikoreksi', 5, (kO ? 2 : 0) + (kL ? 2 : 0) + (kC ? 1 : 0), kO && kL ? 'Omzet dan laba tetap benar setelah koreksi.' : `Saat kuantitas ${pilih.t.id} dikoreksi di salinan dan pivot disegarkan, ${kO ? 'laba' : kL ? 'omzet' : 'omzet dan laba'} belum mengikuti.`);
  const rek: [string, (q: AcuanUjian) => number][] = [[JAWAB.mentah, (q) => q.mentah], [JAWAB.salinan, (q) => q.duplikat], [JAWAB.karantina, (q) => q.karantina.length], [JAWAB.valid, (q) => q.valid]]; const r0 = rek.filter(([a, f]) => dapat(a, f(h))).length, r1 = r0 === 4 && !!tahan && rek.every(([a, f]) => cocok(tahan.s, a, f(tahan.h)));
  tambah('k-rekon', 'ketahanan', 'Mentah = salinan + ditahan + valid, juga setelah data berubah', 5, r0 * 0.75 + (r1 ? 2 : 0), r1 ? 'Keempat jumlah cocok dan tetap cocok setelah satu kuantitas dikosongkan.' : r0 === 4 ? 'Jumlah awal cocok, tetapi tidak ikut berubah saat satu kuantitas dikosongkan.' : `${r0} dari 4 jumlah baris cocok.`);
  // ---------- kerapian 5 ----------
  const utuhSumber = ['transaksi', 'produk'].every((n) => { const a = asli.mesin.cariLembar(n)!, z = awal.mesin.cariLembar(n); if (!z) return false; for (let b = 0; b <= a.maksB; b++) for (let k = 0; k <= a.maksK; k++) if (keJSON(a.nilai(b, k)) !== keJSON(z.nilai(b, k)) || selDi(z, b, k)?.f !== undefined) return false; return true; });
  tambah('r-sumber', 'kerapian', 'Data sumber tetap utuh', 2, utuhSumber ? 2 : 0, utuhSumber ? 'Isi transaksi dan produk sama dengan berkas asli.' : 'Isi lembar transaksi atau produk berubah, terhapus, atau urutannya berganti.');
  const lengkap = LEMBAR_UJIAN.every((n) => s.mesin.cariLembar(n)), pt = s.mesin.cariLembar('Petunjuk'), panduan = pt ? keTeks(s.nilai(PANDUAN, 'Petunjuk')).trim() : ''; const adaPanduan = panduan.length >= 40 && /segar|refresh|perbarui/i.test(panduan);
  tambah('r-nama', 'kerapian', 'Nama lembar dan petunjuk penggunaan', 3, (lengkap ? 1 : 0) + (adaPanduan ? 2 : 0), `${lengkap ? 'Semua lembar ada.' : 'Ada lembar yang hilang atau berganti nama.'} ${adaPanduan ? 'Panduan pemakaian tersedia.' : `Panduan di Petunjuk!${PANDUAN} belum menjelaskan cara memperbarui laporan.`}`);
  return putuskan({ percobaan: x.percobaan, varian: x.varian, mode: o.mode, sumber: x.sumber, butir: B });
}
function bacaTahanan(l: LembarKerja | undefined): Map<string, string> { const m = new Map<string, string>(); if (l) for (let b = 1; b <= l.maksB; b++) { const v = l.nilai(b, 0); if (typeof v === 'string' && v.trim()) m.set(v.trim(), m.get(v.trim()) ?? keTeks(l.nilai(b, 1))); } return m; }

/** Hitung total, bidang, dan keputusan dari butir. Tidak pernah meluluskan bila ada butir yang belum dinilai. */
export function putuskan(d: Pick<HasilUjian, 'percobaan' | 'varian' | 'mode' | 'sumber' | 'butir'>): HasilUjian {
  const perBidang = {} as HasilUjian['perBidang']; let total = 0, mungkin = 0; const bulat = (x: number): number => Math.round(x * 100) / 100;
  for (const b of Object.keys(BOBOT) as BidangUjian[]) { const x = d.butir.filter((y) => y.bidang === b), poin = bulat(x.reduce((a, y) => a + (y.poin ?? 0), 0)); perBidang[b] = { poin, maks: BOBOT[b], persen: bulat((poin / BOBOT[b]) * 100), lengkap: x.length > 0 && x.every((y) => y.poin !== null) }; total += poin; mungkin += x.reduce((a, y) => a + (y.poin ?? y.maks), 0); }
  total = bulat(total); mungkin = bulat(mungkin); const alasan: string[] = []; const tunggu = d.butir.filter((b) => b.poin === null); const terbaik = (b: BidangUjian): number => d.butir.filter((y) => y.bidang === b).reduce((a, y) => a + (y.poin ?? y.maks), 0) / BOBOT[b];
  if (mungkin < 85) alasan.push(tunggu.length ? `Nilai otomatis ${total}. Walaupun semua butir tinjauan mendapat nilai penuh, hasilnya ${mungkin}, masih di bawah 85.` : `Nilai ${total} masih di bawah batas 85.`);
  for (const b of INTI) if (terbaik(b) < 0.7) alasan.push(`${NAMA_BIDANG[b]} baru ${perBidang[b].persen}%. Bidang ini perlu minimal 70%.`);
  if ((d.butir.find((b) => b.id === 'k-koreksi')?.poin ?? 0) < 4) alasan.push('Total omzet dan laba belum sama-sama benar setelah data dikoreksi.');
  const gagal = alasan.length > 0; if (tunggu.length) alasan.push(`${tunggu.length} butir menunggu tinjauan penilai: ${tunggu.map((b) => b.uraian.toLowerCase()).join('; ')}.`);
  const keputusan: HasilUjian['keputusan'] = gagal ? 'belum-lulus' : tunggu.length ? 'menunggu-tinjauan' : 'lulus'; if (keputusan === 'lulus') alasan.push('Semua syarat kelulusan terpenuhi.');
  const lemah = (Object.keys(BOBOT) as BidangUjian[]).filter((b) => terbaik(b) < (INTI.includes(b) ? 0.85 : 0.7)).sort((a, b) => terbaik(a) - terbaik(b)); return { ...d, total, perBidang, keputusan, alasan, remedial: keputusan === 'belum-lulus' ? [...new Set(lemah.flatMap((b) => REMEDIAL[b]))] : [] };
}
export class TinjauanSalah extends Error {}
/** Tambahkan nilai manusia pada butir manual. Butir otomatis tidak bisa ditimpa. */
export function terapkanTinjauan(h: HasilUjian, isian: { id: string; poin: number; catatan: string }[], penilai: string): HasilUjian {
  const m = new Map(isian.map((x) => [x.id, x])); for (const x of isian) { const b = h.butir.find((y) => y.id === x.id); if (!b || b.cara !== 'manual') throw new TinjauanSalah(`Butir ${x.id} tidak bisa ditinjau manual.`); if (!Number.isFinite(x.poin) || x.poin < 0 || x.poin > b.maks) throw new TinjauanSalah(`Poin ${x.id} harus 0 sampai ${b.maks}.`); if (!x.catatan.trim()) throw new TinjauanSalah(`Catatan untuk ${x.id} wajib diisi.`); }
  return putuskan({ percobaan: h.percobaan, varian: h.varian, mode: h.mode, sumber: h.sumber, butir: h.butir.map((b) => { const x = m.get(b.id); return x ? { ...b, poin: x.poin, bukti: `${penilai}: ${x.catatan.trim()}` } : b; }) });
}
/** Varian berikutnya untuk percobaan ulang; berbeda dari yang sudah dipakai selama masih ada. */
export function pilihVarian(hindari: readonly VarianUjian[], acak: () => number = Math.random): VarianUjian { const semua: VarianUjian[] = ['A', 'B', 'C', 'D', 'E']; const sisa = semua.filter((v) => !hindari.includes(v)); const d = sisa.length ? sisa : semua.filter((v) => v !== hindari.at(-1)); return d[Math.min(d.length - 1, Math.floor(acak() * d.length))]!; }
