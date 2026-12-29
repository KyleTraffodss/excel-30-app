import type { ButirUlasan, Percobaan } from '@/kontrak/progres';
import type { KodeKeliru } from '@/kontrak/konten';

/** Operasi tanggal kalender. Waktu lokal dan pergantian zona waktu tidak mengubah selisih hari. */
export function tambahHari(ymd: string, n: number): string {
  const tanggal = new Date(ymd + 'T00:00:00Z');
  tanggal.setUTCDate(tanggal.getUTCDate() + n);
  return tanggal.toISOString().slice(0,10);
}

const jeda = [1, 3, 7, 14, 30];

/** Satu kartu per tugas. Percobaan terbantu memendekkan jeda, ulangan mandiri memperpanjangnya. */
export function jadwal(riwayat: Percobaan[]): ButirUlasan[] {
  const tahap = new Map<string, number>();
  const kartu = new Map<string, ButirUlasan>();
  const unik = new Map(riwayat.map(p => [p.id, p]));
  for (const p of [...unik.values()].sort((a,b) => a.selesai - b.selesai)) {
    if (!['ulasan','pelajaran'].includes(p.konteks) || !/^h\d\d-(p[1-5]-[abc]|bukti)$/.test(p.tugas)) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.hariLokal) || !Number.isFinite(Date.parse(p.hariLokal))) continue;
    const bantuan = !p.lulus || p.hint >= 3 || p.keliru.length >= 2;
    const lama = kartu.get(p.tugas);
    const naikin = p.konteks === 'ulasan' && lama && lama.jatuhTempo <= p.hariLokal;
    const n = bantuan ? 0 : Math.min(jeda.length - 1, (tahap.get(p.tugas) ?? 0) + (naikin ? 1 : 0));
    tahap.set(p.tugas,n);
    kartu.set(p.tugas, {
      tugas: p.tugas, kompetensi: p.kompetensi, varian: p.varian, menit: 3,
      jatuhTempo: tambahHari(p.hariLokal, bantuan && p.konteks !== 'ulasan' ? 0 : jeda[n]!),
      alasan: !p.lulus ? 'Coba lagi tanpa melihat solusi' : p.hint >= 3 ? 'Kurangi petunjuk' : p.keliru.length >= 2 ? 'Latih langkah yang sempat keliru' : 'Uji ingatan dengan latihan berselang',
    });
  }
  return [...kartu.values()].sort((a,b) => a.jatuhTempo.localeCompare(b.jatuhTempo) || a.tugas.localeCompare(b.tugas));
}

export function arahan(kode?: KodeKeliru): string {
  switch (kode) {
    case 'rentang-kurang': case 'rentang-lebih': case 'total-ikut':
      return 'Tandai baris pertama dan terakhir yang berisi data. Apakah rumusmu menyertakan keduanya tepat satu kali?';
    case 'nilai-tempel': case 'referensi-salah': case 'referensi-bergeser': case 'referensi-terkunci':
      return 'Bayangkan satu angka sumber berubah. Sel mana yang harus ikut berubah? Periksa alamatnya di bilah rumus.';
    case 'tanggal-salah': case 'tipe-teks': case 'tipe-salah': case 'format-salah': case 'format-sebagai-teks':
      return 'Bandingkan isi bilah rumus dengan tampilan sel. Untuk menghitung, simpan angka dan atur tampilannya lewat menu Angka.';
    case 'syarat-kurang': case 'syarat-salah': case 'batas-inklusif':
      return 'Uji satu nilai tepat di batas, satu di bawah, lalu satu di atas. Kelompok mana yang harus menerima masing-masing?';
    case 'belum-segar': case 'ringkasan-salah': case 'filter-tersisa':
      return 'Bandingkan jumlah baris sumber dengan ringkasan. Periksa saringan aktif dan segarkan ringkasan setelah sumber berubah.';
    case 'judul-tertimpa': case 'data-berubah':
      return 'Batalkan perubahan terakhir dan cari alamat tujuan sebelum mengetik lagi. Baris judul harus tetap sama.';
    default:
      return 'Pecah tugas menjadi dua langkah. Temukan dahulu sel tujuan, lalu tentukan data yang harus dibaca untuk mengisinya.';
  }
}
