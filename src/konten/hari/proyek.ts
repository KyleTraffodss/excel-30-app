import type { IdKompetensi, Proyek } from '@/kontrak/konten';
import { buatTugas, type Latihan } from './awal';

export function proyek(n: number, judul: string, brief: string, daftar: [IdKompetensi, string, Latihan, string, string, number][]): Proyek {
  return {
    id: 'pr' + n, judul, brief, serahan: daftar.map((x) => x[2].perintah),
    tahap: daftar.map(([kompetensi, , latihan, prinsip, contoh], i) =>
      buatTugas(`pr${n}-${i + 1}`, 'proyek', { kompetensi, prinsip, contoh }, latihan)),
    rubrik: daftar.map(([, bidang, latihan, , , poin]) => ({ bidang, bukti: latihan.perintah, poin })),
  };
}
