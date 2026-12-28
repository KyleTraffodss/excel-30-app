import type { Aksi } from '@/inti/aksi';
import type { Gaya, MetaLembar } from '@/inti/model';
import { bukuDari, type SpekLembar } from '@/inti/sesi';
import type { Cek, Hari, IdKompetensi, JenisTugas, KodeKeliru, Pelajaran, Proyek, SoalKonsep, Tugas } from '@/kontrak/konten';
import peta from '../peta.json';

export const isi = (di: string, ketik: string | number): Aksi => ({ t: 'isi', di, ketik: String(ketik) });
export const pilih = (di: string): Aksi => ({ t: 'pilih', di });
export const gaya = (di: string, gaya: Gaya): Aksi => ({ t: 'format', di, gaya });
export const tetap = (di: string): Cek => ({ c: 'tetap', di });
export const kode = (x: string): string => '`' + x + '`';
export const salah = (aksi: Aksi | Aksi[], kode: KodeKeliru, umpan: string, bukti: string) =>
  ({ aksi: Array.isArray(aksi) ? aksi : [aksi], kode, umpan, bukti });

/** Tabel pendek A–Z untuk contoh dan latihan. Sel null sengaja dibiarkan kosong. */
export function tabel(...baris: Array<Array<SpekLembar[string]>>): SpekLembar {
  const sel: SpekLembar = {};
  baris.forEach((r, i) => r.forEach((v, j) => { if (v !== null) sel[String.fromCharCode(65 + j) + (i + 1)] = v; }));
  return sel;
}

export interface Latihan {
  nama: string;
  data: SpekLembar;
  perintah: string;
  aksi: Aksi[];
  cek: Cek[];
  keliru: Tugas['keliru'];
  arah: string;
  cara: string;
  jawaban: string;
  ganti: Record<string, string | number | null>;
  prediksi?: Tugas['prediksi'];
  alternatif?: Aksi[][];
  lebar?: Record<number, number>;
  lain?: Record<string, SpekLembar>;
  meta?: Partial<MetaLembar>;
}

type Tanya = [pertanyaan: string, benar: string, alasan: string, salah1: string, alasan1: string, salah2: string, alasan2: string];
export interface Materi {
  kompetensi: IdKompetensi;
  tujuan: string;
  masalah: string;
  istilah: [nama: string, arti: string, letak: string];
  prinsip: string;
  contoh: string;
  latihan: [Latihan, Latihan, Latihan];
  kuis: [Tanya, Tanya];
  excel: string;
  dataKuis?: (string|number|null)[][];
}

const buku = (l: Latihan) => bukuDari({ [l.nama]: l.data, ...l.lain }, { [l.nama]: { ...l.meta, lebar: { 0: 110, 1: 100, 2: 100, 3: 100, ...l.lebar } } });
const idHari = (n: number) => 'h' + String(n).padStart(2, '0');
function narasi(a: Aksi): string {
  switch (a.t) {
    case 'pilih': return `Pilih ${kode(a.di)}.`;
    case 'isi': return `Masukkan ${kode(a.ketik)} di ${kode(a.di)}. Tekan Enter.`;
    case 'salin': return `Salin ${kode(a.dari)}. Pilih ${kode(a.ke)}, lalu tekan Tempel.`;
    case 'isiOtomatis': return `Pilih ${kode(a.ke)}, lalu tekan Isi ke bawah.`;
    case 'lebarKolom': return `Atur lebar kolom ${a.kolom} menjadi ${a.px} piksel.`;
    case 'hapusIsi': return `Hapus isi ${kode(a.di)}.`;
    case 'format': return `Perhatikan tampilan ${kode(a.di)} setelah format diterapkan.`;
    case 'urut': return 'Urutkan ' + a.di + ' berdasarkan ' + a.kunci.map((k) => k.kolom + ' ' + k.arah).join(', ') + '.';
    case 'filter': return 'Aktifkan filter di ' + a.di + ' lalu pilih nilai yang diminta.';
    case 'tabel': return 'Ubah ' + a.di + ' menjadi tabel bernama ' + a.nama + '.';
    case 'validasi': return 'Pasang aturan validasi di ' + a.aturan.di + ' lalu uji sebuah isian.';
    case 'formatBersyarat': return 'Pasang format bersyarat pada ' + a.aturan.di + ' dan periksa hasilnya.';
    case 'pivot': return 'Buat pivot dari ' + a.pivot.sumber + ' di ' + a.pivot.di + '.';
    case 'segarkan': return 'Segarkan ringkasan untuk membaca ulang sumber.';
    case 'grafik': return 'Buat grafik ' + a.grafik.jenis + ' dengan judul ' + a.grafik.judul + '.';
    case 'slicer': return 'Tambahkan penyaring untuk bidang ' + a.slicer.bidang + '.';
    case 'slicerPilih': return a.pilih ? 'Saring untuk ' + a.pilih.join(', ') + '.' : 'Hapus pilihan pada penyaring.';
    case 'isiBanyak': return 'Tempel blok data mulai dari ' + a.di + '.';
    default: throw new Error('Narasi demo belum tersedia untuk ' + a.t);
  }
}
export function buatTugas(id: string, jenis: JenisTugas, m: Pick<Materi, 'kompetensi'|'prinsip'|'contoh'>, l: Latihan): Tugas {
  return {
    id, jenis, versi: 1, kompetensi: m.kompetensi, judul: l.nama, buku: buku(l), perintah: l.perintah,
    cek: l.cek, hint: [m.prinsip, l.arah, l.cara, m.contoh, l.jawaban],
    solusi: { aksi: l.aksi, alasan: m.prinsip }, keliru: l.keliru, alternatif: l.alternatif,
    varian: [{ nama: 'Catatan revisi', ubah: l.ganti }], prediksi: l.prediksi,
  };
}

function pelajaran(hari: number, urut: Pelajaran['urut'], m: Materi): Pelajaran {
  const id = idHari(hari) + '-p' + urut, topik = peta[hari - 1]!.topik[urut - 1]!;
  const [istilah, arti, letak] = m.istilah;
  const [a, b, c] = m.latihan;
  const soal = ([tanya, teks, alasan, x, ax, y, ay]: Tanya, n: number): SoalKonsep => {
    const opsi: SoalKonsep['opsi'] = [{ teks: x, alasan: ax }, { teks: y, alasan: ay }];
    opsi.splice((hari + urut + n) % 3, 0, { teks, alasan, benar: true });
    return { id: id + '-k' + n, versi: 1, kompetensi: m.kompetensi, tanya, opsi, data: n === 2 ? m.dataKuis : undefined };
  };
  return {
    id, hari, urut, versi: 1, topik, judul: topik, menit: 9, tujuan: m.tujuan,
    kompetensi: m.kompetensi, prasyarat: [urut === 1 ? idHari(hari - 1) + '-p5' : idHari(hari) + '-p' + (urut - 1)],
    masalah: m.masalah, istilah: [{ istilah, arti, letak }], jelas: [m.prinsip, m.contoh],
    demo: { buku: buku(a), langkah: [
      { kata: a.perintah }, { kata: a.cara, tanya: a.arah },
      ...a.aksi.map((aksi) => ({ aksi, kata: narasi(aksi), ...('di' in aksi && typeof aksi.di === 'string' ? { sorot: aksi.di } : {}) })),
      { kata: m.prinsip },
    ] },
    tugas: [buatTugas(id + '-a', 'dipandu', m, a), buatTugas(id + '-b', 'mandiri', m, b), buatTugas(id + '-c', 'transfer', m, c)],
    kuis: [soal(m.kuis[0], 1), soal(m.kuis[1], 2)],
    rujukan: [{ judul: 'Bantuan dan pembelajaran Excel', url: 'https://support.microsoft.com/id-id/excel' }],
    diExcel: m.excel,
  };
}

export function susun(hari: number, cerita: string, materi: [Materi, Materi, Materi, Materi, Materi], bukti: Latihan, refleksi: string[], proyek?: Proyek): Hari {
  const info = peta[hari - 1]!;
  const akhir = materi[hari === 2 || hari === 3 ? 3 : hari === 4 || hari === 6 ? 0 : 4];
  return {
    hari, cerita, kasus: info.kasus, mode: hari >= 29 ? 'ujian' : proyek ? 'proyek' : 'latihan', refleksi, proyek,
    pelajaran: [pelajaran(hari, 1, materi[0]), pelajaran(hari, 2, materi[1]), pelajaran(hari, 3, materi[2]), pelajaran(hari, 4, materi[3]), pelajaran(hari, 5, materi[4])],
    bukti: buatTugas(idHari(hari) + '-bukti', 'bukti', akhir, bukti),
  };
}
