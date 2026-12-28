import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { bukuDari } from '@/inti/sesi';
import type { Percobaan } from '@/kontrak/progres';
import { SimpananLokal } from '@/simpan';

const buku = (v: number) => bukuDari({ S: { A1: v, A2: '=A1*2' } });
const coba = (id: string, x: Partial<Percobaan> = {}): Percobaan => ({ id, tugas: 'h01-p1-a', versiTugas: 1, varian: null, kompetensi: 'navigasi', konteks: 'pelajaran', mulai: 1, selesai: 2, hariLokal: '2026-12-28', lulus: true, hint: 0, cobaan: 1, keliru: [], aktifMs: 5, ...x });
const baru = async (idb: IDBFactory | undefined): Promise<SimpananLokal> => { const s = new SimpananLokal({ idb, saluran: false, jedaMs: 5 }); await s.buka(); return s; };
describe('penyimpanan', () => {
  it('bertahan setelah ditutup dan dibuka lagi', async () => {
    const f = new IDBFactory(), a = await baru(f); await a.ubahProfil((p) => ({ ...p, nama: 'Uji', posisi: { hari: 1, pelajaran: 'h01-p1', tahap: 'a', diubah: 1 } })); await a.simpanPekerjaan('t', buku(7)); await a.catat(coba('x')); await a.tutup();
    const b = await baru(f); expect(b.profil().posisi?.tahap).toBe('a'); expect((await b.pekerjaan('t'))?.buku.lembar[0]!.sel.A1!.v).toBe(7); expect(b.percobaan()).toHaveLength(1); expect(b.status().s).toBe('tersimpan');
  });
  it('klik ganda tidak menggandakan, bantuan tidak berkurang', async () => {
    const s = await baru(new IDBFactory()); await Promise.all([s.catat(coba('x', { hint: 2, lulus: false })), s.catat(coba('x')), s.catat(coba('x'))]); expect(s.percobaan()).toHaveLength(1); expect(s.percobaan()[0]).toMatchObject({ lulus: true, hint: 2 });
  });
  it('dua tab: tidak menimpa diam-diam', async () => {
    const f = new IDBFactory(), a = await baru(f), b = await baru(f); await a.simpanPekerjaan('t', buku(1), undefined, true); await a.pekerjaan('t'); await b.pekerjaan('t');
    let k = ''; b.saatKonflik((id) => { k = id; }); await a.simpanPekerjaan('t', buku(2), undefined, true); await b.simpanPekerjaan('t', buku(3), undefined, true);
    expect(k).toBe('t'); expect((await a.pekerjaan('t'))!.buku.lembar[0]!.sel.A1!.v).toBe(2); expect((await a.pekerjaan('t~salinan'))!.buku.lembar[0]!.sel.A1!.v).toBe(3);
  });
  it('cadangan bolak-balik; berkas rusak tidak menyentuh data', async () => {
    const a = await baru(new IDBFactory()); await a.catat(coba('x')); await a.simpanPekerjaan('t', buku(9), undefined, true); const teks = await a.ekspor();
    const b = await baru(new IDBFactory()); await b.catat(coba('lama'));
    for (const r of [teks.slice(0, -20), teks.replace('"A1":{"v":9}', '"A1":{"v":8}'), '', '{}', teks.replace('"versi":2', '"versi":99')]) expect((await b.pulihkan(r)).ok).toBe(false);
    expect(b.percobaan()[0]!.id).toBe('lama'); expect((await b.pulihkan(teks)).ok).toBe(true); expect(b.percobaan()[0]!.id).toBe('x'); expect(await b.cadanganOtomatis()).toContain('lama');
  });
  it('kuota penuh: status jelas, data di memori, bisa dicoba lagi', async () => {
    const s = await baru(new IDBFactory()); const db = (s as unknown as { db: IDBDatabase }).db, asli = db.transaction.bind(db);
    db.transaction = (() => { throw new DOMException('penuh', 'QuotaExceededError'); }) as typeof db.transaction;
    await s.catat(coba('x')); await s.simpanPekerjaan('t', buku(4), undefined, true); expect(s.status()).toMatchObject({ s: 'gagal', penuh: true }); expect(s.percobaan()).toHaveLength(1); expect((await s.pekerjaan('t'))!.buku.lembar[0]!.sel.A1!.v).toBe(4);
    db.transaction = asli; await s.cobaLagi(); expect(s.status().s).toBe('tersimpan'); expect((await s.pekerjaan('t'))!.rev).toBe(1);
  });
  it('tanpa IndexedDB tetap jalan di memori dan memberi tahu', async () => { const s = await baru(undefined); expect(s.status().s).toBe('gagal'); await s.simpanPekerjaan('t', buku(1), undefined, true); expect(await s.pekerjaan('t')).not.toBeNull(); });
});
