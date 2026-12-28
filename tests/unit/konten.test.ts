import { describe, expect, it } from 'vitest';
import { hariTersedia, muatHari, PETA } from '@/konten/indeks';
import type { Hari, Tugas } from '@/kontrak/konten';
import type { Aksi } from '@/inti/aksi';
import { Sesi } from '@/inti/sesi';
import { periksa, siapkanBuku } from '@/penilai';

const semua: Hari[] = await Promise.all(hariTersedia().map(muatHari));
const tugasDari = (h: Hari): Tugas[] => [...h.pelajaran.flatMap((p) => p.tugas), h.bukti, ...(h.proyek?.tahap ?? [])];
const main = (t: Tugas, aksi: Aksi[], varian?: number): Sesi => { const s = new Sesi(siapkanBuku(t, varian)); for (const a of aksi) { const r = s.jalankan(a); if (!r.ok) throw new Error(`${t.id}: ${JSON.stringify(a)} ditolak: ${r.pesan}`); } return s; };

describe('susunan', () => {
  it('ID unik, topik cocok, prasyarat sudah lewat', () => {
    const id = new Set<string>(), lewat = new Set<string>(); const pakai = (s: string): void => { expect(id.has(s), s).toBe(false); id.add(s); };
    for (const h of semua) {
      const peta = PETA[h.hari - 1]!; expect(h.kasus).toBe(peta.kasus); expect(h.mode).toBe(peta.mode); expect(h.pelajaran.map((p) => p.topik)).toEqual(peta.topik);
      h.pelajaran.forEach((p, i) => { const d = `h${String(h.hari).padStart(2, '0')}-p${i + 1}`; expect(p.id).toBe(d); pakai(p.id); p.prasyarat.forEach((x) => expect(lewat.has(x), `${p.id} ← ${x}`).toBe(true)); lewat.add(p.id); expect(p.tugas.map((t) => t.id)).toEqual([`${d}-a`, `${d}-b`, `${d}-c`]); expect(p.tugas.map((t) => t.jenis)).toEqual(['dipandu', 'mandiri', 'transfer']); expect(p.tugas[1].varian?.length, p.id).toBeGreaterThan(0); p.kuis.forEach((k) => { pakai(k.id); expect(k.opsi.filter((o) => o.benar)).toHaveLength(1); expect(k.opsi.every((o) => o.alasan)).toBe(true); }); });
      tugasDari(h).forEach((t) => pakai(t.id));
    }
  });
  it('tidak ada soal identik setelah angka dinormalisasi', () => { const ada = new Map<string, string>(); for (const t of semua.flatMap(tugasDari)) { const k = JSON.stringify([t.perintah, t.buku.lembar]).replace(/\d+/g, '#'); expect(ada.get(k), t.id).toBeUndefined(); ada.set(k, t.id); } });
});
for (const h of semua) describe(`hari ${h.hari}`, () => {
  it('demo bisa dijalankan', () => { for (const p of h.pelajaran) { const s = new Sesi(p.demo.buku); for (const l of p.demo.langkah) if (l.aksi) expect(s.jalankan(l.aksi).ok, `${p.id}: ${l.kata}`).toBe(true); } });
  for (const t of tugasDari(h)) it(t.id, () => {
    expect(t.perintah.length).toBeLessThanOrEqual(140); expect(t.hint).toHaveLength(5); expect(t.keliru.length).toBeGreaterThan(0);
    expect(periksa(t, main(t, [])).lulus, 'keadaan awal tidak boleh lulus').toBe(false);
    for (const a of [t.solusi.aksi, ...(t.alternatif ?? [])]) { const r = periksa(t, main(t, a)); expect(r.lulus, JSON.stringify(r.utama)).toBe(true); }
    t.varian?.forEach((_, i) => { const r = periksa(t, main(t, t.solusi.aksi, i), { varian: i }); expect(r.lulus, JSON.stringify(r.utama)).toBe(true); });
    for (const k of t.keliru) { const r = periksa(t, main(t, k.aksi)); expect(r.lulus, k.umpan).toBe(false); expect(r.utama?.pesan).toBe(k.umpan); }
  });
});
