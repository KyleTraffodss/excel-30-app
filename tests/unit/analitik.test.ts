import { describe, expect, it } from 'vitest';
import type { Percobaan } from '@/kontrak/progres';
import { capaian, kemampuan, ringkasKesalahan, statistik } from '@/ui/analitik';

const dasar: Percobaan = { id: '1', tugas: 'h01-p1-a', versiTugas: 1, varian: null, kompetensi: 'masukan', konteks: 'pelajaran', mulai: 0, selesai: 1, hariLokal: '2026-12-29', lulus: true, hint: 0, cobaan: 1, keliru: [], aktifMs: 60000 };

describe('analitik belajar', () => {
  it('menghitung menit, tantangan, dan capaian dari percobaan', () => {
    const p: Percobaan[] = [dasar, { ...dasar, id: '2', tugas: 't-001', keliru: ['nilai-tempel', 'nilai-tempel'] }, { ...dasar, id: '3', tugas: 't-002', lulus: false, hint: 3, keliru: ['rentang-kurang'] }];
    const s = statistik(p);
    expect([s.total, s.lulus, s.menit, s.tantanganLulus]).toEqual([3, 2, 3, 1]);
    expect(ringkasKesalahan(p)).toEqual([
      { kode: 'nilai-tempel', nama: 'Nilai diketik tetap', jumlah: 2 },
      { kode: 'rentang-kurang', nama: 'Rentang kurang', jumlah: 1 },
    ]);
    expect(kemampuan(p)).toMatchObject([{ id: 'masukan', lulus: 2, dicoba: 3, persen: 67 }]);
    expect(capaian(p).find((c) => c.id === 'langkah')?.capai).toBe(true);
    expect(capaian(p).find((c) => c.id === 'hari-1')?.capai).toBe(false);
  });
});
