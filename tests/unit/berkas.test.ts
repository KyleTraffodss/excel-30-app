// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { strToU8, unzipSync, zipSync } from 'fflate';
import { bukuDari, Sesi } from '@/inti/sesi';
import { bacaCSV, tulisCSV } from '@/inti/csv';
import { bacaXLSX, tulisXLSX } from '@/inti/xlsx';

describe('CSV', () => {
  it('menangani BOM, koma, kutip ganda, baris baru, kode dan masukan menyerupai rumus', () => {
    const s = new Sesi(bukuDari({ Data: {} }));
    const baris = bacaCSV('\uFEFFKode,Keterangan,Nilai\r\n0013,"Satu,\n""dua""",=SUM(1)\r\n', ',');
    expect(s.jalankan({ t: 'isiBanyak', di: 'A1', baris }).ok).toBe(true);
    expect([s.nilai('A2'),s.nilai('B2'),s.nilai('C2'),s.sel('C2')?.f]).toEqual(['0013','Satu,\n"dua"','=SUM(1)',undefined]);
    expect(tulisCSV(s.lembar, ',')).toBe('\uFEFFKode,Keterangan,Nilai\r\n0013,"Satu,\n""dua""",\'=SUM(1)\r\n');
    expect(bacaCSV('1;2;3\n', ';', true)).toEqual([["'1","'2","'3"]]);
    expect(() => bacaCSV('"rusak', ',')).toThrow(/kutip/);
  });
});
describe('XLSX', () => {
  const buku = bukuDari({ 'Kios & Toko': { A1: 'A&B<>"', A2: 4, B2: true, C2: { v: 0.25, g: { tebal: true, fmt: '0%', latar: '#AB1234' } } },
    Laporan: { A1: "='Kios & Toko'!A2*2", B2: { v: '=teks' } } }, { Laporan: { gabung: ['A4:C4'] } });
  it('menjaga banyak lembar, formula, tipe dan format melalui ZIP dan XML', () => {
    const ekspor = tulisXLSX(new Sesi(buku).keBuku());
    const salin = bacaXLSX(ekspor);
    const s = new Sesi(salin);
    expect(s.nilai('A1')).toBe('A&B<>"');
    expect(s.nilai('B2')).toBe(true);
    expect(s.sel('C2')?.g).toEqual({ tebal: true, fmt: '0%', latar: '#AB1234' });
    expect(s.nilai('A1','Laporan')).toBe(8);
    expect(s.nilai('B2','Laporan')).toBe('=teks');
    expect(s.cari('Laporan').meta.gabung).toEqual(['A4:C4']);
    expect(s.jalankan({ t: 'isi', di: 'A2', ketik: '7' }).ok).toBe(true);
    expect(s.nilai('A1','Laporan')).toBe(14);
  });
  it('membaca shared strings dan menolak entitas XML', () => {
    const zip = unzipSync(tulisXLSX(buku));
    zip['xl/sharedStrings.xml'] = strToU8('<sst><si><r><t>abc</t></r><r><t>def</t></r></si></sst>');
    zip['xl/worksheets/sheet1.xml'] = strToU8('<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c></row></sheetData></worksheet>');
    expect(bacaXLSX(zipSync(zip)).lembar[0]?.sel.A1?.v).toBe('abcdef');
    zip['xl/sharedStrings.xml'] = strToU8('<!DOCTYPE test><sst/>');
    expect(() => bacaXLSX(zipSync(zip))).toThrow(/XML/);
  });
  it('mengganti buku dengan satu langkah yang bisa dibatalkan', () => {
    const s = new Sesi(bukuDari({ Awal: { A1: 42 } }));
    expect(s.jalankan({ t: 'imporBuku', buku }).ok).toBe(true);
    expect(s.nilai('A1','Laporan')).toBe(8);
    expect(s.jalankan({ t: 'urungkan' }).ok).toBe(true);
    expect(s.nilai('A1')).toBe(42);
    expect(s.jalankan({ t: 'ulangi' }).ok).toBe(true);
    expect(s.nilai('A1','Laporan')).toBe(8);
  });
});
