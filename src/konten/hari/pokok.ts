import type { IdKompetensi } from '@/kontrak/konten';
import type { Materi } from './awal';

type Soal = [tanya: string, benar: string, mengapa: string, x: string, salahX: string, y: string, salahY: string];
export function topik(kompetensi: IdKompetensi, tujuan: string, masalah: string,
  istilah: Materi['istilah'], prinsip: string, contoh: string, latihan: Materi['latihan'],
  konsep: Soal, kasus: Soal, excel: string): Materi {
  return { kompetensi, tujuan, masalah, istilah, prinsip, contoh, latihan, kuis: [konsep, kasus], excel };
}
