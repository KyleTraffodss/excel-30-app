import { describe, expect, it } from 'vitest';
import kasus from '../fixture/kasus.json';
import { bukuDari, Sesi, type SpekLembar } from '@/inti/sesi';
import type { Aksi } from '@/inti/aksi';
import type { Cek, JawabanKeliru, KodeKeliru, Tugas } from '@/kontrak/konten';
import { jalankanSolusi, periksa, siapkanBuku } from '@/penilai';

type Isi = Record<string, SpekLembar>;
export function tugas(isi: Isi, cek: Cek[], solusi: Aksi[], o: Partial<Tugas> & { keliru?: JawabanKeliru[] } = {}): Tugas {
  return { id: 'uji', versi: 1, jenis: 'mandiri', kompetensi: 'agregat', judul: '', perintah: '', buku: bukuDari(isi), cek, hint: ['', '', '', '', ''], solusi: { aksi: solusi, alasan: '' }, keliru: [], ...o };
}
const isi = (di: string, ketik: string): Aksi => ({ t: 'isi', di, ketik });
const kerja = (t: Tugas, aksi: Aksi[], v?: number): Sesi => { const s = new Sesi(siapkanBuku(t, v)); for (const a of aksi) s.jalankan(a); return s; };
const nilai = (t: Tugas, aksi: Aksi[], v?: number) => periksa(t, kerja(t, aksi, v), v === undefined ? {} : { varian: v });

interface K { hari: number; tugas: string; input: Record<string, number | string | null>; tujuan: string; contoh: string; hasil: never; ubah: Record<string, number | string>; hasil_baru: never; jawaban_keliru: string; umpan_balik: string }
const KODE: KodeKeliru[] = ['urutan-operasi', 'rentang-kurang', 'kosong-vs-nol', 'referensi-bergeser', 'batas-inklusif', 'syarat-salah', 'syarat-kurang', 'syarat-kurang', 'posisi-karakter', 'spasi', 'tidak-ditangani', 'urutan'];
describe('12 fixture: diagnosis', () => {
  (kasus as unknown as K[]).forEach((k, i) => {
    const [a, z] = k.tujuan.split(':') as [string, string?]; const jawab = (r: string): Aksi[] => [isi(a, r), ...(k.hari === 8 ? [{ t: 'salin', dari: a, ke: z! } as Aksi] : [])];
    const cek: Cek[] = [{ c: 'nilai', di: k.tujuan, harap: k.hasil }, { c: 'mutasi', ubah: k.ubah, di: k.tujuan, harap: k.hasil_baru }]; const t = tugas({ S: k.input }, cek, jawab(k.contoh));
    it(`${k.hari} ${k.tugas}`, () => {
      const benar = nilai(t, jawab(k.contoh)); expect(benar.utama).toBeNull(); expect(benar.lulus).toBe(true);
      const h = nilai(t, jawab(k.jawaban_keliru)); expect(h.lulus).toBe(false); expect([h.utama!.kode, h.utama!.pesan]).toEqual([KODE[i], expect.any(String)]);
      const t2 = { ...t, keliru: [{ aksi: jawab(k.jawaban_keliru), kode: KODE[i]!, umpan: k.umpan_balik }] }; expect(nilai(t2, jawab(k.jawaban_keliru)).utama).toMatchObject({ pesan: k.umpan_balik, kode: KODE[i] });
    });
  });
});

const kas: Isi = { Kas: { A1: 'Hari', B1: 'Masuk', A2: 'Sen', A3: 'Sel', A4: 'Rab', B2: 100, B3: 250, B4: 75, A5: 'Total' } };
const total = tugas(kas, [{ c: 'nilai', di: 'B5', harap: 425 }, { c: 'rumus', di: 'B5', fungsi: [['SUM']] }, { c: 'mutasi', ubah: { B4: 175 }, di: 'B5', harap: 525 }, { c: 'tetap', di: 'A1:B4' }], [isi('B5', '=SUM(B2:B4)')]);
const sum = (r: string): Tugas => ({ ...total, cek: [{ c: 'nilai', di: 'B5', harap: 425 }, { c: 'mutasi', ubah: { B4: 175 }, di: 'B5' }], solusi: { aksi: [isi('B5', r)], alasan: '' } });
const jual: Isi = { S: { A1: 'Kota', B1: 'Status', C1: 'Nilai', A2: 'Solo', B2: 'Lunas', C2: 50, A3: 'Solo', B3: 'Tempo', C3: 70, A4: 'Tegal', B4: 'Lunas', C4: 90 } };
const jualT = (di: string, r: string, h: never): Tugas => tugas(jual, [{ c: 'nilai', di, harap: h }, { c: 'mutasi', ubah: { C2: 55 }, di }], [isi(di, r)]);
const cari: Isi = { S: { A1: 'Kode', B1: 'Harga', A2: 'K3', B2: 900, A3: 'K1', B3: 650, A4: 'K2', B4: 400, D2: 'K1' } }; const cariT = tugas(cari, [{ c: 'nilai', di: 'E2', harap: 650 }, { c: 'mutasi', ubah: { D2: 'K3' }, di: 'E2', harap: 900 }], [isi('E2', '=VLOOKUP(D2,A2:B4,2,FALSE)')]);
const satu = (h: Cek & { c: 'nilai' }, j: string, awal: SpekLembar = {}): Tugas => tugas({ S: { A1: 'Barang', B1: 'Harga', A2: 'Roti', ...awal } }, [h, { c: 'tetap', di: 'A1:B1' }], [isi(h.di, j)]);
const harga = satu({ c: 'nilai', di: 'B2', harap: 8000 }, '8000');

describe('kasus tersembunyi: diagnosis umum', () => {
  const uji: [string, Tugas, Aksi[], KodeKeliru, RegExp][] = [
    ['belum diisi', harga, [], 'belum-diisi', /B2/], ['salah sel', harga, [isi('C5', '8000')], 'sel-salah', /C5/], ['judul tertimpa', harga, [isi('B1', '8000')], 'judul-tertimpa', /Harga/],
    ['Rp teks', harga, [isi('B2', 'Rp8.000')], 'format-sebagai-teks', /teks/], ['angka teks', harga, [isi('B2', "'8000")], 'tipe-teks', /teks/], ['kata', harga, [isi('B2', 'delapan ribu')], 'tipe-salah', /teks/], ['nol berlebih', harga, [isi('B2', '80000')], 'nilai-salah', /nol/],
    ['nol depan', satu({ c: 'nilai', di: 'B2', harap: '0012' }, "'0012"), [isi('B2', '0012')], 'tipe-salah', /nol di depan/], ['75 bukan 75%', satu({ c: 'nilai', di: 'B2', harap: 0.75 }, '75%'), [isi('B2', '75')], 'tipe-salah', /7500%/],
    ['kosong bukan nol', satu({ c: 'nilai', di: 'B2', harap: null }, ''), [isi('B2', '0')], 'kosong-vs-nol', /Nol/], ['data berubah', total, [isi('B3', '25'), isi('B5', '=SUM(B2:B4)')], 'data-berubah', /B3/],
    ['tempelan', total, [isi('B5', '425')], 'nilai-tempel', /diketik langsung/], ['literal dalam rumus', total, [isi('B5', '=100+250+75')], 'nilai-tempel', /angka/], ['rentang kurang atas', total, [isi('B5', '=SUM(B3:B4)')], 'rentang-kurang', /`B2`/], ['menghitung diri', total, [isi('B5', '=SUM(B2:B5)')], 'siklus', /B5/],
    ['rata-rata bukan total', total, [isi('B5', '=AVERAGE(B2:B4)')], 'fungsi-salah', /rata-rata/], ['ejaan', total, [isi('B5', '=SUMM(B2:B4)')], 'galat', /SUM`/],
    ['total ikut', tugas({ S: { A2: 'a', B2: 5, A3: 'b', B3: 6, A4: 'Total', B4: '=SUM(B2:B3)' } }, [{ c: 'nilai', di: 'D2', harap: 6 }], [isi('D2', '=MAX(B2:B3)')]), [isi('D2', '=MAX(B2:B4)')], 'total-ikut', /B4/],
    ['kolom salah', tugas({ S: { A1: 'Qty', B1: 'Harga', A2: 2, A3: 3, B2: 10, B3: 20 } }, [{ c: 'nilai', di: 'B5', harap: 30 }], [isi('B5', '=SUM(B2:B3)')]), [isi('B5', '=SUM(A2:A3)')], 'referensi-salah', /A2:A3/],
    ['terkunci', tugas({ S: { A2: 2, A3: 3, B2: 10, B3: 20 } }, [{ c: 'nilai', di: 'C2:C3', harap: [20, 60] }], [isi('C2', '=A2*B2'), { t: 'salin', dari: 'C2', ke: 'C3' }]), [isi('C2', '=$A$2*B2'), { t: 'salin', dari: 'C2', ke: 'C3' }], 'referensi-terkunci', /\$/],
    ['operator', tugas({ S: { A2: 7, B2: 3 } }, [{ c: 'nilai', di: 'C2', harap: 4 }], [isi('C2', '=A2-B2')]), [isi('C2', '=A2+B2')], 'operator-salah', /\+/],
    ['SUMIF urutan SUMIFS', jualT('E2', '=SUMIFS(C2:C4,A2:A4,"Solo")', 120 as never), [isi('E2', '=SUMIFS(A2:A4,C2:C4,"Solo")')], 'argumen-tertukar', /SUMIFS/], ['cabang IF tertukar', tugas({ S: { B2: 5 } }, [{ c: 'nilai', di: 'C2', harap: 'Kecil' }], [isi('C2', '=IF(B2<10,"Kecil","Besar")')]), [isi('C2', '=IF(B2<10,"Besar","Kecil")')], 'argumen-tertukar', /IF/],
    ['batas kriteria', jualT('E2', '=COUNTIF(C2:C4,">=70")', 2 as never), [isi('E2', '=COUNTIF(C2:C4,">70")')], 'batas-inklusif', /batas/], ['arah tanda', jualT('E2', '=COUNTIF(C2:C4,">=60")', 2 as never), [isi('E2', '=COUNTIF(C2:C4,"<=60")')], 'operator-salah', /arah/],
    ['kira-kira', cariT, [isi('E2', '=VLOOKUP(D2,A2:B4,2)')], 'pencarian-kira', /persis/], ['IFERROR menutupi', cariT, [isi('E2', '=IFERROR(VLOOKUP(D2,B2:B4,1,FALSE),0)')], 'galat-disembunyikan', /IFERROR/], ['area cari kurang', cariT, [isi('E2', '=VLOOKUP(D2,A4:B4,2,FALSE)')], 'tidak-ditangani', /K1/],
    ['bagi nol', tugas({ S: { A2: 8, B2: 0 } }, [{ c: 'nilai', di: 'C2', harap: 0 }], [isi('C2', '=IF(B2=0,0,A2/B2)')]), [isi('C2', '=A2/B2')], 'galat', /DIV/], ['teks dihitung', tugas({ S: { A1: 'Qty', A2: 8, B2: 2 } }, [{ c: 'nilai', di: 'C2', harap: 16 }], [isi('C2', '=A2*B2')]), [isi('C2', '=A1*B2')], 'tipe-teks', /A1/],
    ['spill', tugas({ S: { A2: 'b', A3: 'a', C3: 'x' } }, [{ c: 'nilai', di: 'E2:E3', harap: ['a', 'b'] }], [isi('E2', '=SORT(A2:A3)')]), [isi('E3', 'z'), isi('E2', '=SORT(A2:A3)')], 'spill-terhalang', /E3/],
    ['tanpa UNIQUE', tugas({ S: { A2: 'b', A3: 'a', A4: 'b' } }, [{ c: 'nilai', di: 'C2:C3', harap: ['a', 'b'] }], [isi('C2', '=SORT(UNIQUE(A2:A4))')]), [isi('C2', '=SORT(A2:A4)')], 'fungsi-salah', /lebih dari sekali/],
    ['angka teks di sumber', tugas({ S: { B2: 5, B3: '10', B4: 1 } }, [{ c: 'nilai', di: 'B6', harap: 16 }], [isi('B3', '10'), isi('B6', '=SUM(B2:B4)')]), [isi('B6', '=SUM(B2:B4)')], 'tipe-teks', /B3/],
    ['tarif diketik', tugas({ S: { B2: 200, F1: 0.1 } }, [{ c: 'nilai', di: 'C2', harap: 20 }, { c: 'mutasi', ubah: { F1: 0.2 }, di: 'C2' }], [isi('C2', '=B2*F1')]), [isi('C2', '=B2*10%')], 'nilai-tempel', /F1/],
    ['tanggal tertukar', satu({ c: 'nilai', di: 'B2', harap: 46082 }, '2026-03-01'), [isi('B2', '2026-01-03')], 'tanggal-salah', /tertukar/],
  ];
  for (const [n, t, a, kode, re] of uji) it(n, () => { const s = kerja(t, a), sebelum = JSON.stringify(s.keBuku()); const h = periksa(t, s); expect({ lulus: h.lulus, kode: h.utama?.kode }, h.utama?.pesan).toEqual({ lulus: false, kode }); expect(h.utama!.pesan).toMatch(re); expect(JSON.stringify(s.keBuku())).toBe(sebelum); expect(nilai(t, t.solusi.aksi).utama).toBeNull(); });
  it('pesan umum tidak membocorkan rumus solusi', () => { for (const [, t, a] of uji) { const p = nilai(t, a).cek.map((c) => c.pesan).join(' '); for (const x of t.solusi.aksi) if (x.t === 'isi' && x.ketik.startsWith('=')) expect(p).not.toContain(x.ketik); } });
});

describe('jawaban alternatif dan varian', () => {
  it('cara lain diakui, bukan diluluskan bila fungsi diminta', () => { const h = nilai(total, [isi('B5', '=B2+B3+B4')]); expect(h).toMatchObject({ lulus: false, nilaiBenarCaraLain: true, utama: { kode: 'fungsi-diminta' } }); expect(h.utama!.pesan).toMatch(/^Hasilmu sudah benar/); });
  it('cara lain lulus bila hanya nilai yang diminta', () => { for (const r of ['=B2+B3+B4', '=SUBTOTAL(9,B2:B4)', '=SUM($B$2:$B$4)', '=SUM(B1:B4)']) expect(nilai(sum('=SUM(B2:B4)'), [isi('B5', r)]).utama, r).toBeNull(); });
  it('varian: acuan dari solusi, harap diabaikan', () => { const t = { ...total, varian: [{ nama: 'v', ubah: { B2: 999, A2: 'Jum' } }] }; expect(nilai(t, [isi('B5', '=SUM(B2:B4)')], 0).lulus).toBe(true); expect(nilai(t, [isi('B5', '=SUM(B2:B3)')], 0).utama!.kode).toBe('rentang-kurang'); expect(jalankanSolusi(t, 0).nilai('B5')).toBe(1324); });
  it('membedakan kosong, teks kosong, 0, FALSE, dan teks angka', () => { const h = (v: string, harap: never) => nilai(tugas({ S: { A1: 'x' } }, [{ c: 'nilai', di: 'B2', harap }], []), v ? [isi('B2', v)] : []).lulus; const nol = 0 as never, salahL = false as never, ks = '' as never, kosong = null as never; expect([h('0', nol), h('', nol), h('FALSE', nol), h("'0", nol)]).toEqual([true, false, false, false]); expect([h('', kosong), h('0', kosong), h('=""', kosong)]).toEqual([true, false, false]); expect([h('=""', ks), h('', ks)]).toEqual([true, false]); expect([h('FALSE', salahL), h('0', salahL)]).toEqual([true, false]); });
});

describe('cek nonrumus', () => {
  const data: Isi = { S: { A1: 'Nama', B1: 'Umur', A2: 'Eva', B2: 30, A3: 'Adi', B3: 20, A4: 'Budi', B4: 25 } }; const t1 = (cek: Cek, sol: Aksi[]): Tugas => tugas(data, [cek], sol);
  const urutB: Aksi = { t: 'urut', di: 'A1:B4', kunci: [{ kolom: 'B', arah: 'naik' }], kepala: true };
  it('urut', () => { const t = t1({ c: 'urut', di: 'A1:B4', kunci: [{ kolom: 'B', arah: 'naik' }] }, [urutB]); expect(nilai(t, [urutB]).lulus).toBe(true); expect(nilai(t, [{ t: 'urut', di: 'B1:B4', kunci: [{ kolom: 'B', arah: 'naik' }], kepala: true }]).utama!.kode).toBe('baris-terpisah'); expect(nilai(t, []).utama!.kode).toBe('urutan'); expect(nilai(t, [{ ...urutB, kepala: false } as Aksi]).utama!.kode).toBe('judul-tertimpa'); });
  it('filter', () => { const f = (op: '>=' | '>'): Aksi => ({ t: 'filter', di: 'A1:B4', syarat: { B: { jenis: 'banding', op, a: 25 } } }); const t = t1({ c: 'filter', terlihat: [2, 4] }, [f('>=')]); expect(nilai(t, [f('>=')]).lulus).toBe(true); expect(nilai(t, [f('>')]).utama).toMatchObject({ kode: 'syarat-salah', pesan: expect.stringMatching(/Baris 4/) }); expect(nilai(t1({ c: 'filter', terlihat: null }, []), [f('>')]).utama!.kode).toBe('filter-tersisa'); });
  it('tampilan, lebar, pilihan, lembar, jejak, kosong, tabel', () => {
    const g: Aksi = { t: 'format', di: 'B2:B4', gaya: { fmt: '"Rp"#,##0' } }; const t = t1({ c: 'tampilan', di: 'B2:B4', angka: 'rupiah' }, [g]); expect(nilai(t, [g]).lulus).toBe(true); expect(nilai(t, []).utama!.kode).toBe('format-salah'); expect(nilai(t, [g, isi('B3', 'Rp20')]).utama!.kode).toBe('format-sebagai-teks');
    expect(nilai(t1({ c: 'tampilan', di: 'A1:B1', gaya: { tebal: true, latar: '*' } }, []), [{ t: 'format', di: 'A1:B1', gaya: { tebal: true, latar: '#ff0' } }]).lulus).toBe(true);
    expect(nilai(t1({ c: 'lebar', kolom: 'A', minPx: 100 }, []), [{ t: 'lebarKolom', kolom: 'A', px: 120 }]).lulus).toBe(true); expect(nilai(t1({ c: 'lebar', kolom: 'A', minPx: 100 }, []), []).lulus).toBe(false);
    const p = t1({ c: 'pilihan', di: 'B2' }, []); expect(nilai(p, [{ t: 'pilih', di: 'B1' }]).utama!.pesan).toMatch(/judul/); expect(nilai(p, [{ t: 'pilih', di: 'A2' }]).utama!.pesan).toMatch(/1 kolom ke kanan/); expect(nilai(p, [{ t: 'pilih', di: 'B2' }]).lulus).toBe(true);
    expect(nilai(t1({ c: 'lembar', ada: ['Rekap Juni'], tidakAda: ['S'] }, []), [{ t: 'lembarNama', dari: 'S', nama: 'RekapJuni' }]).utama!.pesan).toMatch(/sedikit berbeda/);
    expect(nilai(t1({ c: 'jejak', aksi: ['urungkan'], pesan: 'Coba batalkan.' }, []), [isi('D1', '1'), { t: 'urungkan' }]).lulus).toBe(true); expect(nilai(t1({ c: 'kosong', di: 'B3' }, []), []).utama!.kode).toBe('data-berubah');
    const tb = t1({ c: 'tabel', meliputi: 'A1:B4', nama: 'Orang' }, []); expect(nilai(tb, [{ t: 'tabel', di: 'A1:B3', nama: 'Orang' }]).utama!.kode).toBe('rentang-kurang'); expect(nilai(tb, [{ t: 'tabel', di: 'A1:B4', nama: 'Orang' }]).lulus).toBe(true);
  });
  it('validasi, sorot, grafik, slicer, manual', () => {
    const v = (op: '>=' | '>', gayaGalat?: 'peringatan'): Aksi => ({ t: 'validasi', aturan: { di: 'B2:B4', jenis: 'bulat', op, a: '17', ...(gayaGalat ? { gayaGalat } : {}) } }); const tv = t1({ c: 'validasi', di: 'B2:B4', terima: [17, 40], tolak: [16, 'abc'] }, [v('>=')]); expect(nilai(tv, [v('>=')]).lulus).toBe(true); expect(nilai(tv, [v('>')]).utama!.kode).toBe('syarat-salah'); expect(nilai(tv, [v('>=', 'peringatan')]).utama!.pesan).toMatch(/peringatan/);
    const cf = (r: string): Aksi => ({ t: 'formatBersyarat', aturan: { di: 'A2:B4', aturan: { jenis: 'rumus', rumus: r }, gaya: { latar: '#fcc' } } }); const ts: Tugas = tugas(data, [{ c: 'sorot', ya: ['A2:B2'], tidak: ['A3:B4'] }, { c: 'sorot', ya: ['A3:B3'], tidak: ['A4'], ubah: { B3: 41 } }], [cf('=$B2>=30')]); expect(nilai(ts, [cf('=$B2>=30')]).lulus).toBe(true); expect(nilai(ts, [cf('=B2>=30')]).lulus).toBe(false); expect(nilai(ts, [{ t: 'format', di: 'A2:B2', gaya: { latar: '#fcc' } }]).utama!.kode).toBe('belum-diisi');
    const gr: Aksi = { t: 'grafik', grafik: { id: 'g', jenis: 'kolom', judul: 'Umur peserta', kategori: 'A2:A4', seri: [{ nama: 'Umur', nilai: 'S!$B$2:$B$4' }], di: 'D2', sumbuX: 'Nama', sumbuY: 'Tahun' } }; const tg = t1({ c: 'grafik', jenis: ['kolom'], berjudul: true, sumbuBernama: true, mulaiNol: true, kategori: 'A2:A4', memuat: ['B2:B4'] }, [gr]); expect(nilai(tg, [gr]).utama).toBeNull(); expect(nilai(tg, [gr, { t: 'grafikUbah', id: 'g', ubah: { mulaiNol: false } }]).utama!.pesan).toMatch(/nol/);
    const m = nilai(tugas(data, [{ c: 'manual', rubrik: 'Jelas' }, { c: 'lembar', ada: ['S'] }], []), []); expect(m).toMatchObject({ lulus: true, belumDinilai: 1 });
  });
  it('pivot: susunan, hasil, kesegaran (data beku dipasang langsung)', () => {
    const isiJ: Isi = { S: { A1: 'Kota', B1: 'Jenis', C1: 'Nilai', A2: 'Solo', B2: 'ATK', C2: 5, A3: 'Tegal', B3: 'ATK', C3: 7, A4: 'Solo', B4: 'Kue', C4: 1 } }; const t = tugas(isiJ, [{ c: 'pivot', baris: ['Kota'], kolom: ['Jenis'], nilai: [{ kolom: 'Nilai', ringkas: 'SUM' }], hasil: { Solo: 6, 'Solo|ATK': 5, ATK: 12, Total: 13 }, segar: true, tanpaSaring: true }], []);
    const buat = (ringkas: 'SUM' | 'COUNT', saring: Record<string, string[]> = {}): Sesi => { const s = kerja(t, []); s.meta(s.lembar, { pivot: [{ id: 'p', sumber: 'S!A1:C4', di: 'E1', baris: ['Kota'], kolom: ['Jenis'], nilai: [{ kolom: 'Nilai', ringkas }], saring, tembolok: { kepala: ['Kota', 'Jenis', 'Nilai'], data: [['Solo', 'ATK', 5], ['Tegal', 'ATK', 7], ['Solo', 'Kue', 1]] } }] }); return s; };
    expect(periksa(t, buat('SUM')).utama).toBeNull(); expect(periksa(t, buat('COUNT')).utama!.kode).toBe('ringkasan-salah'); expect(periksa(t, buat('SUM', { Kota: ['Solo'] })).utama!.kode).toBe('filter-tersisa'); const s = buat('SUM'); s.jalankan(isi('C2', '9')); expect(periksa(t, s).utama!.kode).toBe('belum-segar'); expect(nilai(t, []).utama!.kode).toBe('belum-diisi');
  });
});
