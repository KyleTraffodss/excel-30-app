import { describe, expect, it } from 'vitest';
import kasus from '../fixture/kasus.json';
import { bukuDari, Sesi } from '@/inti/sesi';
import { Galat } from '@/inti/nilai';
import { INDONESIA, keKanonik, keLokal } from '@/inti/leksikal';
import { bacaMasukan } from '@/inti/masukan';
import { formatAngka } from '@/inti/format';

const larik = (x: unknown): unknown[] => (Array.isArray(x) ? x : [x]);
describe('12 fixture paket', () => {
  for (const k of kasus as unknown as { hari: number; tugas: string; input: Record<string, number | string | null>; tujuan: string; contoh: string; hasil: unknown; ubah: Record<string, number | string>; hasil_baru: unknown; jawaban_keliru: string }[]) {
    it(`hari ${k.hari}: ${k.tugas}`, () => {
      const jalan = (rumus: string): [unknown[], unknown[]] => {
        const s = new Sesi(bukuDari({ S: k.input })); const [a, z] = k.tujuan.split(':') as [string, string?];
        expect(s.jalankan({ t: 'isi', di: a, ketik: rumus }).ok).toBe(true);
        if (k.hari === 8) s.jalankan({ t: 'salin', dari: a, ke: z! });
        const sel = z ? [a, z] : [a]; const baca = (): unknown[] => sel.map((x) => { const v = s.nilai(x); return typeof v === 'number' ? Number(v.toPrecision(12)) : v; });
        const h1 = baca(); for (const [x, v] of Object.entries(k.ubah)) s.jalankan({ t: 'isiBanyak', di: x, baris: [[String(v)]] }); return [h1, baca()];
      };
      const [a, b] = jalan(k.contoh); expect(a).toEqual(larik(k.hasil)); expect(b).toEqual(larik(k.hasil_baru));
      const [c, d] = jalan(k.jawaban_keliru); expect(JSON.stringify([c, d])).not.toBe(JSON.stringify([a, b]));
    });
  }
});
describe('mesin', () => {
  const s = (sel: Record<string, string | number | boolean | null>) => new Sesi(bukuDari({ S: sel }));
  it('siklus, galat, dan pulih', () => {
    const x = s({ A1: '=B1', B1: '=A1+1', C1: '=1/0', D1: '=ZZZ(1)', E1: '=SUM(C1,1)' });
    expect(String(x.nilai('A1'))).toBe('#SIKLUS!'); expect(String(x.nilai('C1'))).toBe('#DIV/0!'); expect(String(x.nilai('D1'))).toBe('#NAME?'); expect(String(x.nilai('E1'))).toBe('#DIV/0!');
    x.jalankan({ t: 'isi', di: 'B1', ketik: '5' }); expect(x.nilai('A1')).toBe(5);
  });
  it('spill terhalang lalu pulih, serta operator #', () => {
    const x = s({ A1: 'b', A2: 'a', A3: 'b', C1: '=SORT(UNIQUE(A1:A3))', C2: 'x', D1: '=COUNTA(C1#)' });
    expect(String(x.nilai('C1'))).toBe('#SPILL!'); x.jalankan({ t: 'hapusIsi', di: 'C2' }); expect([x.nilai('C1'), x.nilai('C2'), x.nilai('D1')]).toEqual(['a', 'b', 2]);
    x.jalankan({ t: 'isi', di: 'A2', ketik: 'c' }); expect(x.nilai('C2')).toBe('c');
    x.jalankan({ t: 'isi', di: 'C2', ketik: '9' }); expect(String(x.nilai('C1'))).toBe('#SPILL!'); x.jalankan({ t: 'urungkan' }); expect(x.nilai('C2')).toBe('c');
  });
  it('sisip/hapus baris menyesuaikan rumus dan bisa diurungkan', () => {
    const x = s({ A1: 1, A2: 2, A3: 3, B1: '=SUM(A1:A3)', C1: '=A2' });
    x.jalankan({ t: 'sisipBaris', di: 2 }); expect(x.sel('B1')!.f).toBe('=SUM(A1:A4)'); expect(x.sel('C1')!.f).toBe('=A3');
    x.jalankan({ t: 'hapusBaris', di: 3 }); expect(x.sel('C1')!.f).toBe('=#REF!'); expect(x.nilai('B1')).toBe(4); expect(x.nilai('C1')).toBeInstanceOf(Galat);
    x.jalankan({ t: 'urungkan' }); x.jalankan({ t: 'urungkan' }); expect(x.sel('B1')!.f).toBe('=SUM(A1:A3)'); expect(x.nilai('C1')).toBe(2);
  });
  it('rantai 20.000 rumus tidak meluap', () => {
    const o: Record<string, string | number> = { A1: 1 }; for (let i = 2; i <= 20000; i++) o[`A${i}`] = `=A${i - 1}+1`; const x = s(o); expect(x.nilai('A20000')).toBe(20000); x.jalankan({ t: 'isi', di: 'A1', ketik: '2' }); expect(x.nilai('A20000')).toBe(20001);
  });
  it('tabel terstruktur meluas saat baris baru ditambah', () => {
    const x = s({ A1: 'Qty', B1: 'Harga', C1: 'Total', A2: 2, B2: 10, E1: '=SUM(Jual[Total])' });
    expect(x.jalankan({ t: 'tabel', di: 'A1:C2', nama: 'Jual' }).ok).toBe(true); x.jalankan({ t: 'isi', di: 'C2', ketik: '=[@Qty]*[@Harga]' }); expect(x.nilai('E1')).toBe(20);
    x.jalankan({ t: 'isi', di: 'A3', ketik: '3' }); x.jalankan({ t: 'isi', di: 'B3', ketik: '5' }); expect(x.nilai('C3')).toBe(15); expect(x.nilai('E1')).toBe(35);
  });
  it('LET, LAMBDA, larik, lintas lembar', () => {
    const x = new Sesi(bukuDari({ 'Data Mentah': { A1: 5 }, H: { A1: "='Data Mentah'!A1*2", A2: '=LET(x,3,x*2)', A3: '=LAMBDA(a,b,a+b)(1,2)', A4: '=SUM({1,2;3,4}*2)', A5: '=-2^2', A6: '=SUM(H!A1:A2)' } }));
    expect(['A1', 'A2', 'A3', 'A4', 'A5', 'A6'].map((a) => x.nilai(a, 'H'))).toEqual([10, 6, 3, 20, 4, 16]);
    x.jalankan({ t: 'lembarNama', dari: 'Data Mentah', nama: 'Mentah' }); expect(x.sel('A1', 'H')!.f).toBe('=Mentah!A1*2'); expect(x.nilai('A1', 'H')).toBe(10);
  });
});
describe('muat ulang', () => {
  it('jejak aksi bisa dipulihkan; ROWS merambatkan galat', () => {
    const a = new Sesi(bukuDari({ S: { A1: 1, B1: '=ROWS(UNIQUE(FILTER(A1:A2,A1:A2>5)))' } })); a.jalankan({ t: 'isi', di: 'A3', ketik: '2' });
    expect(String(a.nilai('B1'))).toBe('#CALC!'); expect(new Sesi(a.keBuku(), { jejak: [...a.jejak] }).jejak).toEqual(a.jejak);
  });
});
describe('regional', () => {
  it('rumus lokal bolak-balik', () => {
    const f = '=IF(B2>=0.5,"a,b;c",ROUND(C2*1.5,2))'; const l = keLokal(f, INDONESIA); expect(l).toBe('=IF(B2>=0,5;"a,b;c";ROUND(C2*1,5;2))'); expect(keKanonik(l, INDONESIA)).toEqual({ rumus: f, catatan: null });
    expect(keKanonik('=SUM(A1,B1)', INDONESIA)).toEqual({ rumus: '=SUM(A1,B1)', catatan: 'koma-sebagai-pemisah' }); expect(keKanonik('=B2*0,1', INDONESIA).rumus).toBe('=B2*0.1');
  });
  it('masukan & format', () => {
    expect(bacaMasukan('8.000', INDONESIA)).toMatchObject({ v: 8000 }); expect(bacaMasukan('75%', INDONESIA)).toEqual({ v: 0.75, fmt: '0%' }); expect(bacaMasukan('Rp8.000', INDONESIA).v).toBe('Rp8.000'); expect(bacaMasukan('0012', INDONESIA).v).toBe(12); expect(bacaMasukan("'0012", INDONESIA).v).toBe('0012');
    expect(formatAngka(1234567.5, '"Rp"#,##0', INDONESIA)).toBe('Rp1.234.568'); expect(formatAngka(-0.256, '0.0%', INDONESIA)).toBe('-25,6%'); expect(formatAngka(46023, 'd mmmm yyyy', INDONESIA)).toBe('1 Januari 2026');
  });
});
