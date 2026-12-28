import { describe, expect, it } from 'vitest';
import { bukuDari, Sesi } from '@/inti/sesi';
import { INDONESIA } from '@/inti/leksikal';
import { KendaliGrid } from '@/ui/grid/kendali';
import { dariTSV, keTSV } from '@/ui/grid/papan';
import { cariSaran, fungsiAktif, lengkapiKurung, siklusDolar, warnai } from '@/ui/grid/rumus';
import { Sumbu } from '@/ui/grid/ukuran';

const siap = (): KendaliGrid => new KendaliGrid(new Sesi(bukuDari({ Kios: { A1: 'Barang', B1: 'Harga', B2: 10, B3: 20, B4: 30, B5: 40, B6: 50 }, Lain: { A1: 7 } }), { regional: INDONESIA }));
const T = (b: number, k: number) => ({ b, k });

describe('pemilihan', () => {
  it('memilih kolom dan baris penuh tanpa galat', () => { const c = siap(); c.pilihKolom(1); expect(c.sesi.pilihan).toMatchObject({ di: 'B1', area: 'B:B' }); c.pilihBaris(1); expect(c.sesi.pilihan).toMatchObject({ di: 'A2', area: '2:2' }); });
  it('memperluas ke segala arah dengan sel aktif tetap', () => { const c = siap(); c.pilihTitik(3, 1); c.gerak(-1, 0, { perluas: true }); c.gerak(-1, 0, { perluas: true }); expect(c.sesi.pilihan).toMatchObject({ di: 'B4', area: 'B2:B4' }); c.gerak(1, 0, { perluas: true }); expect(c.sesi.pilihan.area).toBe('B3:B4'); c.gerak(1, 0, { perluas: true }); c.gerak(1, 0, { perluas: true }); expect(c.sesi.pilihan).toMatchObject({ di: 'B4', area: 'B4:B5' }); });
  it('Ctrl+panah berhenti di tepi data', () => { const c = siap(); c.pilihTitik(0, 1); c.gerak(1, 0, { lompat: true }); expect(c.sesi.pilihan.di).toBe('B6'); });
  it('sel gabungan terpilih utuh', () => { const c = siap(); c.jalankan({ t: 'gabung', di: 'D1:F2' }); c.pilihTitik(0, 3); expect(c.sesi.pilihan.area).toBe('D1:F2'); c.gerak(0, 1); expect(c.sesi.pilihan.di).toBe('G1'); });
});
describe('menulis rumus', () => {
  it('menunjuk dan menarik rentang di dalam SUM, kurung ditutup sendiri', () => {
    const c = siap(); c.pilihTitik(6, 1); c.mulai({ teks: '=SUM(', mode: 'masuk' }); expect(c.tunjuk(T(1, 1))).toBe(true); c.tunjuk(T(1, 1), T(5, 1)); expect(c.sunting!.teks).toBe('=SUM(B2:B6');
    expect(c.selesai('bawah')).toBe(true); expect(c.sesi.nilai('B7')).toBe(150); expect(c.sesi.sel('B7')!.f).toBe('=SUM(B2:B6)'); expect(c.sesi.pilihan.di).toBe('B8');
  });
  it('B2 : B6 lewat tombol titik dua', () => { const c = siap(); c.pilihTitik(6, 1); c.mulai({ teks: '=SUM(' }); c.tunjuk(T(1, 1)); c.sisip(':'); c.tunjuk(T(5, 1)); expect(c.sunting!.teks).toBe('=SUM(B2:B6'); });
  it('menunjuk lintas lembar lalu kembali', () => { const c = siap(); c.pilihTitik(6, 1); c.mulai({ teks: '=' }); c.lembarKe('Lain'); c.tunjuk(T(0, 0)); expect(c.sunting!.teks).toBe('=Lain!A1'); c.selesai(); expect(c.sesi.lembar.nama).toBe('Kios'); expect(c.sesi.nilai('B7')).toBe(7); });
  it('tidak menunjuk bila kursor sesudah angka', () => { const c = siap(); c.mulai({ teks: '=5' }); expect(c.bisaTunjuk).toBe(false); });
  it('rumus rusak tetap terbuka dengan pesan', () => { const c = siap(); c.mulai({ teks: '=5+*' }); expect(c.selesai()).toBe(false); expect(c.sunting!.galat).toBeTruthy(); c.batal(); expect(c.sesi.nilai('A1')).toBe('Barang'); });
  it('selesai dua kali tidak menulis dua kali', () => { const c = siap(); c.pilihTitik(6, 0); c.mulai({ teks: '5' }); c.selesai(); const n = c.sesi.jejak.filter((a) => a.t === 'isi').length; c.selesai(); expect(c.sesi.jejak.filter((a) => a.t === 'isi').length).toBe(n); });
  it('membuka dan menutup sel tanpa mengubah tidak menjadi aksi', () => { const c = siap(); c.mulai(); c.selesai(); expect(c.sesi.jejak.some((a) => a.t === 'isi')).toBe(false); });
});
it('siklus $', () => { const s = (t: string): string => siklusDolar(t, t.length, INDONESIA)!.teks; expect(s('=B2')).toBe('=$B$2'); expect(s('=$B$2')).toBe('=B$2'); expect(s('=B$2')).toBe('=$B2'); expect(s('=$B2')).toBe('=B2'); expect(s('=B2:B6')).toBe('=$B$2:$B$6'); });
it('argumen aktif, saran, kurung, warna', () => {
  expect(fungsiAktif('=IF(SUM(A1;A2);', 15, INDONESIA)).toEqual({ nama: 'IF', arg: 1 }); expect(fungsiAktif('=IF(SUM(A1;', 11, INDONESIA)).toEqual({ nama: 'SUM', arg: 1 });
  expect(cariSaran('=su', 3, INDONESIA)!.daftar[0]!.teks).toBe('SUM'); expect(cariSaran('="su', 4, INDONESIA)).toBeNull(); expect(lengkapiKurung('=IF(A1>1;SUM(B1:B2', INDONESIA)).toBe('=IF(A1>1;SUM(B1:B2))');
  expect(warnai('=B2+C2+B2', INDONESIA).rujukan.map((r) => r.warna)).toEqual([1, 2, 1]);
});
describe('papan klip', () => {
  it('TSV bolak-balik', () => { const d = [['a\tb', 'c"d'], ['e\nf', '']]; expect(dariTSV(keTSV(d))).toEqual(d); expect(dariTSV('1\t2\r\n3\r\n')).toEqual([['1', '2'], ['3', '']]); });
  it('tempel internal membawa rumus, tempelan luar tidak menjalankan rumus', () => { const c = siap(); c.jalankan({ t: 'isi', di: 'C2', ketik: '=B2*2' }); c.pilihTitik(1, 2); const t = c.salin(); c.pilihTitik(2, 2); c.tempel(t); expect(c.sesi.nilai('C3')).toBe(40); c.pilihTitik(3, 2); c.tempel(t, 'nilai'); expect(c.sesi.sel('C4')!.f).toBeUndefined(); expect(c.sesi.nilai('C4')).toBe(20); c.pilihTitik(8, 0); c.tempel('=1+1\t5'); expect(c.sesi.nilai('A9')).toBe('=1+1'); expect(c.sesi.nilai('B9')).toBe(5); });
});
it('Sumbu melompati baris tersembunyi', () => { const s = new Sumbu(5, 10, { 1: 30 }, [2]); expect(s.total).toBe(60); expect(s.cari(39)).toBe(1); expect(s.cari(41)).toBe(3); });
