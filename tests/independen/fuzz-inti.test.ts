/** Fuzz berbenih tetap. FUZZ_BENIH=mulai:jumlah memperluas cakupan tanpa mengubah berkas. */
import { describe, expect, it } from 'vitest';
import type { Aksi } from '@/inti/aksi';
import { Sesi } from '@/inti/sesi';
import { beda, muatUlang, pembangkit, potretSesi } from './bantu';

const [mulai, jumlah] = (process.env.FUZZ_BENIH ?? '1:60').split(':').map(Number) as [number, number];
const LANGKAH = 60;
type Gagal = { benih: number; ke: number; aksi: Aksi | string; beda: string[] };
/** Kumpulkan beberapa kegagalan agar laporan memperlihatkan polanya, bukan hanya yang pertama. */
function semuaBenih(f: (benih: number, lapor: (g: Omit<Gagal, 'benih'>) => void) => void): void {
  const gagal: Gagal[] = []; let n = 0;
  for (let b = mulai; b < mulai + jumlah; b++) { let sudah = false; f(b, (g) => { if (!sudah) { sudah = true; n++; if (gagal.length < 6) gagal.push({ benih: b, ...g, beda: g.beda.slice(0, 4) }); } }); }
  expect(gagal, `${n}/${jumlah} benih gagal`).toEqual([]);
}
describe(`fuzz inti, benih ${mulai}..${mulai + jumlah - 1} × ${LANGKAH} aksi`, () => {
  it('urungkan semua memulihkan persis; ulangi semua mengembalikan persis', () => semuaBenih((benih, lapor) => {
    const g = pembangkit(benih), s = new Sesi(g.buku()); const jejak = [potretSesi(s)]; const aksi: Aksi[] = [];
    for (let i = 0; i < LANGKAH; i++) { const a = g.aksi(s); const sebelum = s.bisaUrung; void sebelum; const t0 = potretSesi(s); let ok: boolean; try { ok = s.jalankan(a).ok; } catch (e) { return lapor({ ke: i, aksi: a, beda: [`melempar ${String(e)}`] }); }
      const t = potretSesi(s); const d = beda(t0, t); if (!ok) { if (d.length) return lapor({ ke: i, aksi: a, beda: ['ditolak tetapi mengubah buku', ...d] }); continue; }
      if (d.length) { jejak.push(t); aksi.push(a); } }
    const cekJalan = (arah: 'urungkan' | 'ulangi'): boolean => { const urut = arah === 'urungkan' ? [...jejak].reverse() : jejak; let ke = 0; for (let j = 0; j < 400; j++) { let r; try { r = s.jalankan({ t: arah }); } catch (e) { lapor({ ke, aksi: arah, beda: [`melempar ${String(e)}`] }); return false; } if (!r.ok) break; const p = potretSesi(s); if (beda(p, urut[ke]!).length === 0) continue; ke++; const d = beda(p, urut[ke] ?? {}); if (d.length) { lapor({ ke, aksi: arah === 'urungkan' ? aksi[aksi.length - ke]! : aksi[ke - 1]!, beda: [arah, ...d] }); return false; } } if (ke !== jejak.length - 1) { lapor({ ke, aksi: arah, beda: [`berhenti di ${ke} dari ${jejak.length - 1}`] }); return false; } return true; };
    if (cekJalan('urungkan')) cekJalan('ulangi');
  }), 300_000);

  it('hitung ulang inkremental = muat ulang penuh dari JSON setelah setiap aksi', () => semuaBenih((benih, lapor) => {
    const g = pembangkit(benih + 100_000), s = new Sesi(g.buku());
    for (let i = 0; i < LANGKAH; i++) {
      const a: Aksi = g.r() < 0.12 && s.bisaUrung ? { t: 'urungkan' } : g.r() < 0.05 && s.bisaUlang ? { t: 'ulangi' } : g.aksi(s);
      try { s.jalankan(a); } catch (e) { return lapor({ ke: i, aksi: a, beda: [`melempar ${String(e)}`] }); }
      const d = beda(potretSesi(s, { tanpaSembunyi: true }), potretSesi(muatUlang(s), { tanpaSembunyi: true }));
      if (d.length) return lapor({ ke: i, aksi: a, beda: d });
    }
  }), 300_000);
});
