import { FORMAT } from '@/inti/format';
import type { Gaya } from '@/inti/model';
import { gaya, salah, susun, tabel, tetap, type Latihan } from './awal';
import { topik } from './pokok';

const rp = { fmt: FORMAT.rupiah }, dua = { fmt: FORMAT.desimal2 }, tanggal = { fmt: FORMAT.tanggal };
const judul = { tebal: true, batas: { bawah: true } };
const menu = 'Di tab Beranda, buka daftar Format Angka lalu pilih kategori yang sesuai.';
function rapi(nama: string, jenis: string, barang: string, a: number, b: number, langkah: string, format: Gaya, di: string): Latihan {
  const sorot = di === 'A1:B1' ? 'baris judul' : di.startsWith('A') ? 'nama barang' : jenis;
  const cara = format.fmt ? 'Ketuk menu format angka yang awalnya bertuliskan Umum.' : format.rata ? 'Buka Lainnya lalu Perataan.' : 'Gunakan Tebal lalu Lainnya, Garis tepi, Bawah saja.';
  return {
    nama, data: tabel(['Barang', jenis], [barang, a], ['Bonus', b]),
    perintah: `Pilih ${di} (${sorot}) lalu terapkan ${langkah}. Pertahankan isi tabel.`,
    aksi: [gaya(di, format)], cek: [tetap('A1:B3'), { c: 'tampilan', di, gaya: format }],
    arah: 'Bagian mana yang perlu dirapikan tanpa diketik ulang?', cara, jawaban: `Pilih ${di}. ${cara} Terapkan ${langkah}.`,
    ganti: { B3: b + 1, A3: 'Contoh' },
    keliru: [salah(gaya(di, { miring: true }), 'format-salah', `${di} baru dicetak miring. ${cara}`, di)],
  };
}
const uang = (nama: string, barang: string, nilai: number) => rapi(nama, 'Harga', barang, nilai, 500, 'format Rupiah', rp, 'B2:B3');
const desimal = (nama: string, barang: string, berat: number) => rapi(nama, 'Berat (kg)', barang, berat, 0.5, 'format Dua desimal', dua, 'B2:B3');
const rata = (nama: string, barang: string, posisi: 'kiri'|'tengah'|'kanan') => rapi(nama, 'Stok', barang, 120, 15, 'Rata ' + posisi, { rata: posisi }, 'A2:A3');
const batas = (nama: string, barang: string, jenis: string) => rapi(nama, jenis, barang, 30, 2, 'tebal dan garis tepi bawah', judul, 'A1:B1');
const tempo = (nama: string, barang: string, awal: number) => rapi(nama, 'Berlaku', barang, awal, awal + 7, 'format Tanggal pendek (Tanggal)', tanggal, 'B2:B3');
const bukti: Latihan = {
  nama: 'Katalog', data: tabel(['Barang', 'Harga', 'Berlaku'], ['Kain', 50000, 46040], ['Benang', 6000, 46043]),
  perintah: 'Tebalkan A1:C1 dengan garis tepi bawah. Beri B2:B3 format Rupiah dan C2:C3 format Tanggal pendek. Jaga semua nilai.',
  aksi: [gaya('A1:C1', judul), gaya('B2:B3', rp), gaya('C2:C3', tanggal)], ganti: { B2: 55000, C3: 46044 },
  cek: [tetap('A1:C3'), { c: 'tampilan', di: 'A1:C1', gaya: judul }, { c: 'tampilan', di: 'B2:B3', angka: 'rupiah' }, { c: 'tampilan', di: 'C2:C3', gaya: tanggal }],
  arah: 'Apa perbedaan isi kolom B dan C?', cara: 'Atur judul dengan alat teks dan garis. Gunakan menu angka untuk dua rentang di bawahnya.',
  jawaban: 'Pilih A1:C1, tekan Tebal dan Garis tepi lalu Bawah saja. Pilih B2:B3 lalu Rupiah. Pilih C2:C3 lalu Tanggal.',
  keliru: [salah(gaya('A1:C1', { tebal: true }), 'format-salah', 'Judul sudah tebal. Tambahkan garis tepi bawah lalu rapikan kedua kolom angka.', 'A1:C1')],
};
export default susun(4, 'Katalog kios akan dibagikan ke pelanggan. Harga, berat dan masa berlaku masih tampil sebagai bilangan biasa. Rapikan tampilannya sambil menjaga data untuk perhitungan.', [
  topik('format', 'Menampilkan nilai sebagai Rupiah.', 'Harga 27000 sulit dibaca sekilas.',
    ['Format angka', 'Aturan tampilan angka.', 'Tombol Umum di bilah alat'],
    'Pilih angka harga lalu pilih Rupiah. Angka asli tetap bisa dijumlahkan.', 'Misalnya angka 12000 tampil sebagai Rp12.000 di pengaturan Indonesia.',
    [uang('Minuman', 'Es jeruk', 8000), uang('Kue', 'Bolu', 38000), uang('Jasa', 'Cuci sepatu', 24000)],
    ['Mana yang menjaga harga sebagai angka?', 'Format Rupiah', 'Hanya tampilan berubah.', 'Mengetik Rp 500', 'Huruf dapat membuat teks.', 'Awali dengan petik', 'Petik memaksa teks.'],
    ['Angka 9800 diberi format Rupiah. Nilai dasarnya?', '9800', 'Jumlahnya tetap.', '98', 'Tidak dibagi seratus.', '980000', 'Tidak dikalikan seratus.'], menu),
  topik('format', 'Menampilkan dua digit di belakang pemisah desimal.', 'Berat paket tercatat dengan ketelitian yang berbeda.',
    ['Desimal', 'Bagian angka di belakang pemisah.', 'Menu angka, pilihan Dua desimal'],
    'Atur jumlah digit tampilan agar kolom mudah dipindai. Bilah rumus tetap menunjukkan nilai lengkap.', 'Pada pengaturan Indonesia, 2,567 tampil sebagai 2,57 dengan dua desimal.',
    [desimal('Paket', 'Garam', 1.875), desimal('Kiriman', 'Biji kopi', 2.4), desimal('Bagasi', 'Tas', 7.126)],
    ['Apa tampilan dua desimal untuk 3,5?', '3,50', 'Nol mengisi tempat kedua.', '3,05', 'Nilainya berubah.', '3,500', 'Itu tiga tempat.'],
    ['Berat 2,344 ditampilkan sebagai 2,34. Nilai hitungnya?', '2,344', 'Tampilan saja yang dibulatkan.', '2,34', 'Itu tampilan.', '2', 'Pecahannya masih tersimpan.'], menu),
  topik('format', 'Mengatur posisi isi tanpa menambahkan spasi.', 'Nama barang tidak sejajar.',
    ['Perataan', 'Posisi teks dalam kotak.', 'Lainnya lalu Perataan'],
    'Gunakan Rata kiri, tengah atau kanan untuk mengatur letak teks. Pilih seluruh bagian yang ingin dibuat konsisten.', 'Untuk menengahkan kode L di D4, pilih D4 lalu Rata tengah. Tidak perlu mengetik spasi.',
    [rata('Camilan', 'Keripik', 'tengah'), rata('Satuan', 'Paket', 'kanan'), rata('Restoran', 'Sup', 'tengah')],
    ['Cara menengahkan teks?', 'Rata tengah', 'Mengatur posisi dalam sel.', 'Tambah spasi', 'Spasi mengubah isi.', 'Ubah harga', 'Nilai tidak mengatur posisi teks.'],
    ['Mana untuk menggeser teks ke sisi kanan sel yang sama?', 'Rata kanan', 'Sel tetap di tempat.', 'Potong ke sel lain', 'Alamat ikut berubah.', 'Tambah kolom', 'Struktur berubah.'], 'Gunakan kelompok Perataan di Beranda.'),
  topik('format', 'Membedakan judul dengan tebal dan garis bawah baris.', 'Pelanggan mengira judul sebagai produk pertama.',
    ['Garis tepi', 'Garis pada batas sel.', 'Lainnya lalu Garis tepi'],
    'Pilih baris judul saja. Tekan Tebal lalu tambahkan garis tepi bawah agar batas data terlihat.', 'Pada tabel C4:F9, terapkan tebal dan garis bawah sel hanya di C4:F4.',
    [batas('Warung', 'Teh', 'Jumlah'), batas('Grosir', 'Dus', 'Unit'), batas('Loket', 'Tiket', 'Kursi')],
    ['Area mana yang ditebalkan sebagai judul di A1:B5?', 'A1:B1', 'Hanya baris pertama.', 'A2:B5', 'Itu data.', 'B1:B5', 'Hanya satu kolom.'],
    ['Garis pemisah selebar sel dibuat dengan apa?', 'Garis tepi bawah', 'Membentang sepanjang sel.', 'Teks bergaris bawah', 'Hanya sepanjang tulisan.', 'Miring', 'Hanya memiringkan teks.'], 'Di Beranda, pilih Tebal lalu batas bawah dari menu Borders.'),
  topik('format', 'Menampilkan nomor seri sebagai tanggal.', 'Kolom Berlaku menampilkan angka lima digit.',
    ['Format tanggal', 'Tampilan kalender untuk nomor seri.', 'Menu format angka'],
    'Pilih sel berisi nomor seri lalu terapkan Tanggal. Isinya tetap angka, sehingga dua tanggal bisa dibandingkan.', 'Nomor seri 46023 tampil sebagai 01/01/2026 pada sistem tanggal 1900.',
    [tempo('Diskon', 'Roti', 46025), tempo('Promosi', 'Kopi', 46050), tempo('Garansi', 'Kabel', 46100)],
    ['Setelah nomor seri diformat Tanggal, apa yang tersimpan?', 'Angka', 'Kalender adalah tampilan.', 'Nama bulan saja', 'Hari dan tahun tetap ada.', 'Teks bebas', 'Format tidak mengganti tipe.'],
    ['Dua nomor seri berselisih 7. Jaraknya?', 'Seminggu', 'Satu unit seri adalah satu hari.', 'Tujuh bulan', 'Bulan berbeda panjang.', 'Tujuh jam', 'Jam adalah pecahan hari.'], menu),
], bukti, ['Apa perbedaan mengubah tampilan dan mengubah isi?', 'Bagaimana memeriksa nilai asli sebuah harga?']);
