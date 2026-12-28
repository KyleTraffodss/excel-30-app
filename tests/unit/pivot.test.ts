import { describe, expect, it } from 'vitest';
import { bukuDari, Sesi } from '@/inti/sesi';
import { serialDari } from '@/inti/nilai';
import { segar, hasilPivot } from '@/penilai/pivot';
import type { Pivot } from '@/inti/model';

const pivot: Pivot = { id: 'p', sumber: 'Data!A1:D6', di: 'A1', baris: ['Kota'], kolom: ['Jenis'], nilai: [{ kolom: 'Nilai', ringkas: 'SUM' }], saring: {} };
function contoh(): Sesi {
  return new Sesi(bukuDari({ Laporan: { F1: '=D4*2' }, Data: {
    A1: 'Kota', B1: 'Jenis', C1: 'Nilai', D1: 'Tanggal',
    A2: 'Solo', B2: 'ATK', C2: 5, D2: serialDari(2026, 1, 2),
    A3: 'Tegal', B3: 'ATK', C3: 7, D3: serialDari(2026, 1, 4),
    A4: 'Solo', B4: 'Kue', C4: 1, D4: serialDari(2026, 5, 1),
  } }));
}

describe('PivotTable simulasi', () => {
  it('mengisi sel, menyegarkan rumus terkait, menjaga tembolok dan riwayat', () => {
    const s = contoh();
    expect(s.jalankan({ t: 'pivot', pivot })).toEqual({ ok: true });
    const p = s.lembar.meta.pivot[0]!;
    expect(p.area).toBe('A1:D4');
    expect(['A2','B2','C2','D2','C3','D4','F1'].map((a) => s.nilai(a))).toEqual(['Solo',5,1,6,null,13,26]);
    expect(hasilPivot(p, 'Solo|ATK')).toBe(s.nilai('B2'));
    expect(segar(s, p, s.lembar)).toBe(true);
    s.jalankan({ t: 'isi', lembar: 'Data', di: 'C2', ketik: '8' });
    expect(segar(s, p, s.lembar)).toBe(false);
    expect(s.jalankan({ t: 'pivotUbah', id: 'p', ubah: { kolom: [] } }).ok).toBe(true);
    expect([s.nilai('B4'), s.nilai('D4'), s.nilai('F1')]).toEqual([13,null,0]);
    expect(s.jalankan({ t: 'segarkan' }).ok).toBe(true);
    expect(s.nilai('B4')).toBe(16);
    s.jalankan({ t: 'urungkan' });
    expect(s.nilai('B4')).toBe(13);
    s.jalankan({ t: 'ulangi' });
    expect(s.salinan().nilai('B4')).toBe(16);
    s.jalankan({ t: 'pivotHapus', id: 'p' });
    expect(s.sel('B4')).toBeUndefined();
  });
  it('mengelompokkan bulan, menghitung rata-rata berbobot dan persentase, serta menyaring', () => {
    const s = contoh();
    expect(s.jalankan({ t: 'pivot', pivot: { ...pivot, baris: ['Tanggal'], kelompok: { Tanggal: 'bulan' }, kolom: [],
      nilai: [{ kolom: 'Nilai', ringkas: 'AVERAGE' }, { kolom: 'Nilai', ringkas: 'SUM', tampil: 'persenTotal' }] } }).ok).toBe(true);
    expect(['A2','B2','B4','C2','C4'].map((a) => s.nilai(a))).toEqual(['2026-01',6,13/3,12/13,1]);
    expect(s.jalankan({ t: 'slicer', slicer: { id: 's', pivot: ['p'], judul: 'Bulan', bidang: 'Tanggal', pilih: ['2026-05'], di: 'G1' } }).ok).toBe(true);
    expect([s.nilai('A2'),s.nilai('B3'),s.nilai('B4')]).toEqual(['2026-05',1,null]);
    expect(s.jalankan({ t: 'slicerPilih', id: 's', pilih: null }).ok).toBe(true);
    expect(s.nilai('B4')).toBe(13/3);
  });
  it('menolak tumpang tindih, kolom salah dan sumber rusak tanpa merusak buku', () => {
    const s = contoh(), awal = s.keBuku();
    for (const ubah of [{ di: 'F1' }, { sumber: 'rusak' }, { baris: ['Gaib'] }, { di: 'XFD1' }]) {
      expect(s.jalankan({ t: 'pivot', pivot: { ...pivot, ...ubah } }).ok).toBe(false);
      expect(s.keBuku()).toEqual(awal);
    }
    expect(s.jalankan({ t: 'pivot', lembar: 'Data', pivot }).ok).toBe(false);
    expect(s.keBuku()).toEqual(awal);
  });
  it('mengikuti tabel bernama tanpa baris total', () => {
    const s = contoh();
    expect(s.jalankan({ t: 'tabel', di: 'A1:D4', nama: 'Penjualan', lembar: 'Data' }).ok).toBe(true);
    expect(s.jalankan({ t: 'tabelTotal', nama: 'Penjualan', lembar: 'Data', aktif: true }).ok).toBe(true);
    expect(s.jalankan({ t: 'pivot', pivot: { ...pivot, sumber: 'Penjualan' } }).ok).toBe(true);
    expect(s.nilai('D4')).toBe(13);
  });
});
it('menandai semua anggota siklus bertumpang tindih, terlepas dari urutan hitung dan undo', () => {
  const s = new Sesi(bukuDari({ S: { A1: '=B1+C1', B1: '=IFERROR(C1,3)', C1: '=A1', D1: '=IFERROR(B1,4)' } }));
  const cek = (): void => {
    for (const a of ['A1','B1','C1']) expect(String(s.nilai(a))).toBe('#SIKLUS!');
    expect(s.nilai('D1')).toBe(4);
  };
  cek();
  s.jalankan({ t: 'isi', di: 'C1', ketik: '2' });
  expect(s.nilai('A1')).toBe(4);
  s.jalankan({ t: 'urungkan' });
  cek();
});
