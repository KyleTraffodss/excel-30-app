import type { SpekLembar } from '@/inti/sesi';
import type { Acuan, Cek } from '@/kontrak/konten';
import { isi, kode, salah, tetap, type Latihan } from './awal';

export type Ubah = Record<string, string | number | null>;
export type Hasil = Acuan | Acuan[] | Acuan[][];
export interface Hitung {
  nama: string; data: SpekLembar; di: string; perintah: string; rumus: string; harap: Hasil;
  ubah: Ubah; sesudah: Hasil; varian?: Ubah; jaga: string[];
  arah: string; cara: string; salah: string; umpan: string;
  fungsi?: string[]; rujuk?: string[]; hasilDi?: string; alternatif?: string[]; cek?: Cek[];
}
/** Hasil dan hasil setelah perubahan dihitung penyusun, terpisah dari mesin lembar. */
export function hitung(h: Hitung): Latihan {
  const { nama, data, di, perintah, rumus, harap, ubah, sesudah, arah, cara } = h;
  const hasil = h.hasilDi ?? di;
  const potong = Array.isArray(harap) ? harap[0] : harap;
  const awal = Array.isArray(potong) ? potong[0] : potong;
  const tempel = typeof awal === 'string' && awal ? "'" + awal : typeof awal === 'number' ? String(awal) : '0';
  return {
    nama, data, perintah, arah, cara, jawaban: `Pilih ${kode(di)}, ketik ${kode(rumus)} lalu tekan Enter.`,
    aksi: [isi(di, rumus)], alternatif: h.alternatif?.map((r) => [isi(di, r)]),
    cek: [...h.jaga.map(tetap), { c: 'nilai', di: hasil, harap }, { c: 'rumus', di, fungsi: h.fungsi?.map((f) => [f]), rujuk: h.rujuk },
      { c: 'mutasi', di: hasil, ubah, harap: sesudah }, ...(h.cek ?? [])],
    keliru: [
      salah(isi(di, tempel), 'nilai-tempel', `${di} berisi nilai tetap. Awali dengan tanda sama dengan dan rujuk data sumber.`, di),
      salah(isi(di, h.salah), 'referensi-salah', h.umpan, di),
    ],
    ganti: h.varian ?? ubah,
    prediksi: Object.values(ubah).every((x) => x !== null) ? { ubah: ubah as Record<string, string | number>, tanya: `Apa yang terjadi di ${di} jika ${Object.entries(ubah).map(([k, v]) => k + ' menjadi ' + v).join(' dan ')}?`, di } : undefined,
  };
}
