import { serialDari } from '@/inti/nilai';
import { isi, kode, salah, susun, tabel, tetap, type Latihan } from './awal';

function masukkan(nama: string, orang: string, judul: string, ketik: string, harap: number|string, buruk: string, alasan: string): Latihan {
  return {
    nama, data: tabel(['Nama', judul], [orang]), perintah: `Lengkapi ${judul} untuk ${orang} di B2 dengan ${ketik.replace(/^'/, '')}.`,
    cek: [tetap('A1:B1'), tetap('A2'), { c: 'nilai', di: 'B2', harap }, ...(/%|\//.test(ketik) ? [{ c: 'tampilan' as const, di: 'B2', angka: ketik.includes('%') ? 'persen' as const : 'tanggal' as const }] : [])],
    aksi: [isi('B2', ketik)], ganti: { A3: 'Riri', B3: harap },
    arah: `Apa kegunaan kolom ${judul}?`, cara: alasan, jawaban: `Pilih B2, ketik ${kode(ketik)} dan tekan Enter.`,
    keliru: [salah(isi('B2', buruk), 'tipe-salah', `Periksa isian B2. ${alasan}`, 'B2')],
  };
}
const nol = (nama: string, orang: string, id: string) => masukkan(nama, orang, 'ID', "'" + id, id, id, 'Simpan kode sebagai teks. Tambahkan tanda petik tunggal sebelum angka pertama.');
const tanggal = (nama: string, orang: string, d: number, m: number) => masukkan(nama, orang, 'Tanggal masuk', `${d}/${m}/2026`, serialDari(2026, m, d), `'${d}/${m}/2026`, 'Gunakan hari/bulan/tahun dan hilangkan tanda petik agar tanggal dapat dihitung.');
const persen = (nama: string, orang: string, p: number) => masukkan(nama, orang, 'Kehadiran', p + '%', p / 100, String(p), 'Tambahkan tanda persen setelah angka. Sel menyimpan angka dibagi seratus.');
function absen(nama: string, a: string, b: string): Latihan {
  return {
    nama, data: tabel(['Nama', 'Absen'], [a], [b, 0]), perintah: `${a} selalu hadir. Isikan nol di B2. Data ${b} belum masuk, kosongkan B3.`,
    aksi: [isi('B2', 0), { t: 'hapusIsi', di: 'B3' }], cek: [tetap('A1:B1'), tetap('A2:A3'), { c: 'nilai', di: 'B2', harap: 0 }, { c: 'kosong', di: 'B3' }],
    arah: 'Siapa yang sudah memiliki catatan lengkap?', cara: 'Catat nol untuk yang tidak pernah absen. Gunakan Hapus isi untuk data yang belum tersedia.',
    jawaban: 'Ketik 0 di B2. Pilih B3 lalu tekan Hapus isi.', ganti: { A4: 'Dian', B4: 1 },
    keliru: [salah(isi('B2', 0), 'kosong-vs-nol', 'B3 masih bernilai nol. Hapus isinya untuk menandai laporan yang belum diterima.', 'B3')],
  };
}

const bukti: Latihan = {
  nama: 'Pendaftaran', data: tabel(['Nama', 'ID', 'Hadir'], ['Rika']), perintah: 'Catat ID 0012 di B2 dengan semua nolnya dan kehadiran 75% sebagai angka persen di C2.',
  aksi: [isi('B2', "'0012"), isi('C2', '75%')], cek: [tetap('A1:C1'), tetap('A2'), { c: 'nilai', di: 'B2', harap: '0012' }, { c: 'nilai', di: 'C2', harap: 0.75 }, { c: 'tampilan', di: 'C2', angka: 'persen' }],
  arah: 'Mana yang berfungsi sebagai pengenal dan mana yang akan dihitung?', cara: 'Awali kode dengan petik tunggal dan akhiri tingkat kehadiran dengan tanda persen.',
  jawaban: "Ketik `'0012` di B2 lalu `75%` di C2.", ganti: { A2: 'Dini' },
  keliru: [salah([isi('B2', '0012'), isi('C2', '75%')], 'tipe-salah', 'ID terlihat sebagai 12. Awali ketikan di B2 dengan petik tunggal agar nolnya bertahan.', 'B2')],
};
export default susun(3, 'Lina merekap pendaftar kursus. Setiap peserta punya kode, tanggal masuk dan persentase kehadiran. Dua laporan masih ditunggu.', [
  {
    kompetensi: 'tipe-data', tujuan: 'Membedakan isian nama dan bilangan yang akan dihitung.', masalah: 'Mengapa jumlah sesi tidak ikut dijumlahkan?',
    istilah: ['Tipe data', 'Cara lembar menafsirkan isi sel.', 'Nilai yang diterima setelah Enter'],
    prinsip: 'Nama boleh memuat huruf dan spasi. Untuk jumlah, letakkan satuannya di judul dan ketik angkanya saja.',
    contoh: 'Pada kolom Jam, ketik `8` agar nilainya bisa dijumlahkan. Simpan nama kelas seperti Tari Bali sebagai teks.',
    latihan: [
      masukkan('Lukis', 'Ega', 'Jumlah sesi', '6', 6, '6 sesi', 'Ketik angka saja. Satuan sudah ada pada judul.'),
      masukkan('Musik', 'Tari', 'Jam belajar', '12', 12, "'12", 'Hilangkan petik tunggal agar jumlah jam menjadi angka.'),
      masukkan('Pendaftaran baru', 'Ina', 'Kelas', 'Bahasa Inggris', 'Bahasa Inggris', 'Inggris', 'Masukkan nama kelas lengkap dengan spasi di tengah.'),
    ],
    kuis: [
      ['Isian mana yang bisa langsung dihitung sebagai jumlah buku?', '7', 'Bilangan murni.', '7 buku', 'Huruf menjadikannya teks.', "'7", 'Petik membuatnya teks.'],
      ['Di mana sebaiknya menaruh satuan menit?', 'Di judul kolom', 'Sel data dapat diisi angka.', 'Setelah setiap angka di selnya', 'Isian menjadi teks.', 'Menggantikan nama peserta', 'Identitas peserta hilang.'],
    ], excel: 'Di semua versi Excel, lihat isi asli di bilah rumus setelah memilih sel.',
  },
  {
    kompetensi: 'tipe-data', tujuan: 'Menjaga panjang kode termasuk semua nol awal.', masalah: 'Kode 0034 berubah menjadi 34.',
    istilah: ['Petik tunggal', 'Penanda bahwa ketikan berikutnya harus disimpan sebagai teks.', 'Sebelum karakter pertama'],
    prinsip: 'Nol depan membedakan pengenal. Ketik tanda petik tunggal sebelum kode supaya semua digit disimpan.',
    contoh: "Untuk kode 008, ketik `'008`. Yang terlihat adalah 008.",
    latihan: [nol('Kode peserta', 'Eli', '0034'), nol('Kartu ujian', 'Bani', '0076'), nol('Nomor loker', 'Sita', '00018')],
    kuis: [
      ['Cara menyimpan kode 014 sebagai teks?', "'014", 'Petik menjaga tiga digit.', '14', 'Nolnya sudah hilang.', '014%', 'Persen mengubah nilainya.'],
      ['Mengapa kode disimpan sebagai teks?', 'Setiap karakter bermakna', 'Nol awal bisa menjadi bagian kode.', 'Agar bisa dirata-ratakan', 'Itu kegunaan bilangan.', 'Agar nilainya lebih besar', 'Panjang kode berbeda dari besar angka.'],
    ], excel: 'Untuk banyak kode sekaligus, pilih kolom lalu pilih format Teks sebelum mengetik.',
  },
  {
    kompetensi: 'tanggal', tujuan: 'Memasukkan tanggal yang dikenali sebagai nilai kalender.', masalah: 'Lina ingin mengurutkan peserta menurut tanggal masuk.',
    istilah: ['Nomor seri', 'Bilangan yang mewakili satu tanggal.', 'Di balik format tanggal'],
    prinsip: 'Di lembar latihan ini pakai hari/bulan/tahun. Tanggal yang sah disimpan sebagai angka sehingga urutannya bisa dibandingkan.',
    contoh: 'Ketik `19/6/2026` untuk 19 Juni 2026 lalu tekan Enter. Pastikan tahun terbaca lengkap.',
    latihan: [tanggal('Awal semester', 'Nita', 15, 2), tanggal('Kursus singkat', 'Rini', 21, 3), tanggal('Magang', 'Putra', 30, 11)],
    kuis: [
      ['Di latihan ini 7/9/2026 berarti apa?', '7 September 2026', 'Hari ditulis lebih dahulu.', '9 Juli 2026', 'Itu urutan bulan/hari.', '7 Oktober 2026', 'September adalah bulan ke-9.'],
      ['Tanggal mana yang sah?', '28/2/2026', 'Februari memiliki 28 hari tahun ini.', '31/4/2026', 'April hanya 30 hari.', '29/2/2026', '2026 bukan tahun kabisat.'],
    ], excel: 'Di Excel, periksa urutan hari dan bulan pada pengaturan regional sebelum memasukkan banyak tanggal.',
  },
  {
    kompetensi: 'tipe-data', tujuan: 'Memasukkan persentase sebagai pecahan yang bisa dihitung.', masalah: 'Kehadiran seperempat kelas salah terbaca sebesar 25 kali kelas penuh.',
    istilah: ['Persen', 'Bagian per seratus.', 'Tanda % sesudah angka'],
    prinsip: 'Akhiri angka dengan % agar lembar menyimpan pecahan yang sesuai. Pada kehadiran penuh, 100% bernilai satu.',
    contoh: 'Ketik `25%` untuk seperempat. Nilai yang disimpan adalah 0,25.',
    latihan: [persen('Pemula', 'Irma', 80), persen('Lanjutan', 'Hana', 60), persen('Relawan', 'Bayu', 90)],
    kuis: [
      ['Berapa nilai dasar 50%?', '0,5', '50 dibagi 100.', '50', 'Itu nilai tanpa tanda persen.', '5', 'Pembaginya seratus.'],
      ['Bila 8 dari 10 hadir, masukkan apa?', '80%', '8/10 sama dengan 80/100.', '8%', 'Itu 8 dari 100.', '800%', 'Itu delapan kali seluruh kelas.'],
    ], excel: 'Di sel kosong berformat Umum, masukkan angka langsung diikuti tanda persen.',
  },
  {
    kompetensi: 'tipe-data', tujuan: 'Membedakan laporan bernilai nol dari laporan yang belum masuk.', masalah: 'Dua peserta tampak sama-sama tidak pernah absen. Satu laporan sebenarnya belum diterima.',
    istilah: ['Sel kosong', 'Sel tanpa isi dan tanpa rumus.', 'Di baris yang laporannya belum tersedia'],
    prinsip: 'Simpan angka nol jika pengamatan sudah dilakukan dan hasilnya nol. Hapus isi saat data masih ditunggu.',
    contoh: 'Jika toko buka tetapi tidak ada penjualan, catat 0. Jika kasir belum melapor, biarkan sel kosong.',
    latihan: [absen('Pagi', 'Rika', 'Dedi'), absen('Sore', 'Gita', 'Cici'), absen('Pelatihan', 'Rudi', 'Anto')],
    kuis: [
      ['Berapa absen peserta yang selalu hadir?', '0', 'Sudah diamati dan tidak ada absen.', 'Kosong', 'Laporan tersedia.', '1', 'Satu berarti pernah absen.'],
      ['Apa yang membuat sel betul-betul kosong?', 'Hapus isi', 'Menghilangkan isi sel.', 'Ketik satu spasi', 'Spasi adalah karakter.', 'Masukkan nol', 'Nol adalah nilai.'],
    ], excel: 'Gunakan Beranda lalu Hapus Isi. Tombol Delete di Windows juga menghapus isi tanpa menggeser sel.',
  },
], bukti, ['Kapan nol pertama justru penting?', 'Apa akibat menulis nol saat data belum diterima?']);
