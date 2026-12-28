import { describe, expect, it } from 'vitest';
import type { HasilUjian, VarianUjian } from '@/kontrak/ujian';
import { bacaProduk, bacaTransaksi, bacaCsv, hitungAcuan } from '@/ujian/acuan';
import { bukuUjian, JAWAB, nilaiUjian, pilihVarian, putuskan, terapkanTinjauan } from '@/ujian';
import { kerjakan, kunci, serahan, sumber, type Ubahan } from './rujukan-ujian';

const V: VarianUjian[] = ['A', 'B', 'C', 'D', 'E'];
const nilai = (v: VarianUjian, o: Ubahan = {}, rusak?: (s: ReturnType<typeof kerjakan>) => void): HasilUjian => { const s = kerjakan(v, o); rusak?.(s); return nilaiUjian(serahan(s, v), sumber(v), { mode: 'mandiri' }); };
const poin = (h: HasilUjian, id: string): number | null => h.butir.find((b) => b.id === id)!.poin;
const tinjau = (h: HasilUjian, p = 1): HasilUjian => terapkanTinjauan(h, h.butir.filter((b) => b.poin === null).map((b) => ({ id: b.id, poin: Math.floor(b.maks * p), catatan: 'ok' })), 'Penilai');

describe('acuan dan rujukan', () => {
  for (const v of V) it(`varian ${v}: acuan CSV dan penyelesaian rumus cocok dengan kunci`, () => {
    const k = kunci(v), d = sumber(v), h = hitungAcuan(bacaTransaksi(d.transaksi), bacaProduk(d.produk)); expect({ m: h.mentah, d: h.duplikat, q: h.karantina.map((x) => x.id).sort(), v: h.valid, c: h.cabang, b: h.bulan, t: h.terbaik, o: h.omzet, l: h.laba }).toEqual({ m: k.mentah, d: k.duplikat, q: [...k.karantina].sort(), v: k.valid, c: k.cabang, b: k.bulan, t: k.terbaik, o: k.omzet, l: k.laba_kotor });
    const s = kerjakan(v); const j = (a: string) => s.nilai(a, 'Jawaban'); expect([j(JAWAB.mentah), j(JAWAB.salinan), j(JAWAB.konflik), j(JAWAB.karantina), j(JAWAB.valid), j(JAWAB.omzet), j(JAWAB.laba), j(JAWAB.terbaik)]).toEqual([k.mentah, k.duplikat, 0, k.karantina.length, k.valid, k.omzet, k.laba_kotor, k.terbaik]);
    for (let b = 18; b < 22; b++) expect([j(`B${b}`), j(`C${b}`)]).toEqual(k.cabang[String(j(`A${b}`))]);
    const n = nilaiUjian(serahan(s, v), d, { mode: 'mandiri' }); expect(n.butir.filter((b) => b.poin !== null && b.poin !== b.maks).map((b) => [b.id, b.poin, b.bukti])).toEqual([]); expect(n.butir.reduce((a, b) => a + b.maks, 0)).toBe(100); expect(n.keputusan).toBe('menunggu-tinjauan'); const t = tinjau(n); expect([t.total, t.keputusan]).toEqual([100, 'lulus']);
  });
  it('CSV: kutipan dan koma', () => expect(bacaCsv('a,b\r\n"x, ""y""",2\n')).toEqual([['a', 'b'], ['x, "y"', '2']]));
  it('templat tidak memuat angka kunci', () => { for (const v of V) { const d = sumber(v), t = JSON.stringify(bukuUjian(d.produk, d.transaksi, v)), k = kunci(v); for (const x of [k.omzet, k.laba_kotor, ...Object.values(k.cabang).flat()]) expect(t).not.toContain(String(x)); } });
});
describe('serahan bermasalah', () => {
  it('templat kosong tidak lulus dan tidak menggagalkan penilai', () => { const d = sumber('A'), h = nilaiUjian({ ...serahan(bukuUjian(d.produk, d.transaksi, 'A'), 'A'), memo: '' }, d, { mode: 'mandiri' }); expect(h.keputusan).toBe('belum-lulus'); expect(h.total).toBeLessThan(5); expect(h.remedial.length).toBeGreaterThan(3); });
  it('angka tempelan', () => { const h = nilai('A', {}, (s) => { const l = s.cari('Jawaban'); s.jalankan({ t: 'salin', lembar: l.nama, dari: 'A4:D33', ke: 'A4', hanya: 'nilai' }); }); expect(poin(h, 'f-omzet')).toBe(0); expect(poin(h, 'k-koreksi')).toBe(0); expect(h.keputusan).toBe('belum-lulus'); expect(h.butir.find((b) => b.id === 'f-omzet')!.bukti).toMatch(/diketik langsung/); });
  it('tanpa buang salinan', () => { const h = nilai('B', { tanpaDedup: true }); expect(poin(h, 'f-omzet')).toBeLessThan(5); expect(poin(h, 'p-duplikat')).toBeLessThan(5); expect(h.keputusan).toBe('belum-lulus'); });
  it('SKU asing ditebak harganya', () => { const h = nilai('C', { skuAsal: true }); expect(poin(h, 'l-asing')).toBeLessThan(5); expect(poin(h, 'p-kecuali')).toBeLessThan(6); expect(h.keputusan).toBe('belum-lulus'); });
  it('konflik ID tidak ditandai', () => { const h = nilai('D', { tanpaKonflik: true }); expect(poin(h, 'p-duplikat')).toBe(3); expect(h.butir.find((b) => b.id === 'p-duplikat')!.bukti).toMatch(/konflik/); });
  it('konflik ID pada data sumber ditahan seluruhnya', () => { const d = sumber('A'), id = d.transaksi.split('\n')[1]!.split(',')[0]!; const t = `${d.transaksi.trim()}\n${id},2026-01-01,Bogor,P01,9\n`; const h = hitungAcuan(bacaTransaksi(t), bacaProduk(d.produk)); expect(h.konflik).toEqual([id]); expect(h.mentah).toBe(h.duplikat + h.valid + h.karantina.length + 1); const n = nilaiUjian(serahan(kerjakan('A', {}, { ...d, transaksi: t }), 'A'), { ...d, transaksi: t }, { mode: 'mandiri' }); expect(poin(n, 'f-omzet')).toBe(8); expect(poin(n, 'p-kecuali')).toBe(6); });
  it('pembagi nol', () => { const h = nilai('E', { tanpaPengamanNol: true }); expect(poin(h, 'f-margin')).toBe(6); expect(h.butir.find((b) => b.id === 'f-margin')!.bukti).toMatch(/DIV/); });
  it('rumus menunjuk nilai beku: koreksi tidak diikuti', () => { const h = nilai('A', {}, (s) => { s.jalankan({ t: 'salin', lembar: 'Bersih', dari: 'A2:L127', ke: 'A2', hanya: 'nilai' }); }); expect(poin(h, 'f-omzet')).toBe(8); expect(poin(h, 'k-koreksi')).toBe(0); expect(tinjau(h).keputusan).toBe('belum-lulus'); expect(h.alasan.join(' ')).toMatch(/setelah data dikoreksi/); });
  it('sumber diubah', () => { const h = nilai('A', {}, (s) => { s.jalankan({ t: 'isi', lembar: 'transaksi', di: 'C2', ketik: 'Bogor' }); }); expect(poin(h, 'r-sumber')).toBe(0); });
  it('saringan tertinggal, XLSX ditinjau manusia', () => { const h = nilai('A', {}, (s) => { const l = s.cari('Dashboard'); s.meta(l, { slicer: l.meta.slicer.map((x) => ({ ...x, pilih: ['2026-01'] })) }); }); expect(poin(h, 'd-filter')).toBe(3); const x = nilaiUjian({ ...serahan(kerjakan('A'), 'A'), sumber: 'xlsx' }, sumber('A'), { mode: 'mandiri' }); expect([poin(x, 'd-pivot'), poin(x, 'd-filter'), x.keputusan]).toEqual([null, null, 'menunggu-tinjauan']); });
  it('bukti tidak menyebut angka kunci', () => { const k = kunci('A'); const t = JSON.stringify([nilai('A', { tanpaDedup: true }), nilai('A', { skuAsal: true })]); for (const x of [k.omzet, k.laba_kotor, ...Object.values(k.cabang).flat(), ...Object.values(k.bulan).flat()]) { expect(t).not.toContain(String(x)); expect(t).not.toContain(x.toLocaleString('id-ID')); } });
});
describe('keputusan', () => {
  let simpan: HasilUjian | null = null; const penuh = (): HasilUjian => (simpan ??= tinjau(nilai('A'))); const dengan = (p: Record<string, number | null>): HasilUjian => { const h = penuh(); return putuskan({ ...h, butir: h.butir.map((b) => (b.id in p ? { ...b, poin: p[b.id]! } : b)) }); };
  it('ambang 84/85', () => { const p85 = dengan({ 'd-visual': 0, 'd-filter': 0, 'a-bulan': 0 }), p84 = dengan({ 'd-visual': 0, 'd-filter': 0, 'a-bulan': 0, 'r-nama': 2 }); expect([p85.total, p85.keputusan]).toEqual([85, 'lulus']); expect([p84.total, p84.keputusan]).toEqual([84, 'belum-lulus']); });
  it('bidang inti di bawah 70% menggagalkan walau total ≥85', () => { for (const [p, n] of [[{ 'l-persis': 5 }, 'Pencarian'], [{ 'p-kecuali': 0 }, 'Pembersihan'], [{ 'f-omzet': 0 }, 'Formula'], [{ 'k-rekon': 1 }, 'Ketahanan']] as [Record<string, number>, string][]) { const h = dengan(p); expect(h.total).toBeGreaterThanOrEqual(85); expect(h.keputusan).toBe('belum-lulus'); expect(h.alasan.join()).toContain(n); expect(h.remedial.length).toBeGreaterThan(0); } });
  it('tepat 70% masih lulus', () => expect(dengan({ 'k-rekon': 2 }).keputusan).toBe('lulus'));
  it('butir belum dinilai menahan kelulusan', () => expect(dengan({ 'r-nama': null }).keputusan).toBe('menunggu-tinjauan'));
  it('tinjauan: batas poin, butir otomatis terkunci, catatan wajib', () => { const h = nilai('A'); expect(() => terapkanTinjauan(h, [{ id: 'd-visual', poin: 6, catatan: 'x' }], 'P')).toThrow(); expect(() => terapkanTinjauan(h, [{ id: 'f-omzet', poin: 8, catatan: 'x' }], 'P')).toThrow(); expect(() => terapkanTinjauan(h, [{ id: 'd-visual', poin: 5, catatan: ' ' }], 'P')).toThrow(); });
  it('varian remedial berbeda', () => { for (let i = 0; i < 20; i++) expect(['D', 'E']).toContain(pilihVarian(['A', 'B', 'C'])); expect(pilihVarian(['A', 'B', 'C', 'D', 'E'], () => 0.99)).toBe('D'); });
  it('kunci yang tidak cocok menghentikan penilaian', () => expect(() => nilaiUjian(serahan(kerjakan('A'), 'A'), sumber('A'), { mode: 'resmi', kunci: { omzet: 1, laba: 1, valid: 1, terbaik: 'x' } })).toThrow());
});
