import { describe, it, expect } from 'vitest';
import type { Percobaan } from '@/kontrak/progres';
import { arahan, jadwal, tambahHari } from '@/ui/kelas/ulasan';

const dasar: Percobaan = {
  id: 'awal', tugas: 'h06-p1-a', versiTugas: 1, varian: null, kompetensi: 'agregat',
  konteks: 'pelajaran', mulai: 1, selesai: 2, hariLokal: '2028-02-28',
  lulus: true, hint: 0, cobaan: 1, keliru: [], aktifMs: 42,
};
const ulang: Percobaan = { ...dasar, konteks: 'ulasan', id: 'ulang', selesai: 5, hariLokal: '2028-02-29' };
describe('Jadwal ulang dan tutor lokal', () => {
  it('mengikuti hari kalender, termasuk kabisat', () => {
    expect(tambahHari('2028-02-28', 1)).toBe('2028-02-29');
    expect(tambahHari('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('menampilkan tugas berbantuan langsung dan memisahkan kuis', () => {
    expect(jadwal([{...dasar, hint: 3}, {...dasar, id: 'q', konteks: 'kuis', tugas: 'h06-p1-k1'}]))
      .toMatchObject([{jatuhTempo:'2028-02-28', tugas:'h06-p1-a'}]);
  });
  it('mengurutkan percobaan, menyingkirkan duplikat dan memperpanjang interval', () => {
    expect(jadwal([ulang, dasar, ulang])).toMatchObject([{jatuhTempo: '2028-03-03'}]);
    expect(jadwal([dasar, ulang, {...ulang, id:'lagi', selesai:8, hariLokal:'2028-03-03'}]))
      .toMatchObject([{jatuhTempo: '2028-03-10'}]);
  });
  it('mengulang hari berikutnya setelah kesulitan', () => {
    expect(jadwal([dasar, {...ulang, keliru:['siklus','siklus']}])).toMatchObject([{jatuhTempo:'2028-03-01'}]);
    expect(arahan('batas-inklusif')).toContain('tepat di batas');
    expect(arahan('nilai-tempel')).toContain('angka sumber berubah');
  });
});
