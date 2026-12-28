import { bukuDari, type SpekLembar } from '@/inti/sesi';
import { FORMAT } from '@/inti/format';
import type { Hari, Rujukan, Tugas } from '@/kontrak/konten';

const T = { tebal: true } as const, rp = FORMAT.rupiah;
const j = (v: string) => ({ v, g: T });
const uang = (v?: number) => ({ ...(v === undefined ? {} : { v }), g: { fmt: rp } });
const lebar = (...px: number[]) => ({ lebar: Object.fromEntries(px.map((x, i) => [i, x])) });
const satu = (nama: string, s: SpekLembar, ...px: number[]) => bukuDari({ [nama]: s }, { [nama]: lebar(...px) });
const kios = () => satu('Kios', { A1: j('Barang'), B1: j('Harga'), A2: 'Roti', B2: uang() }, 120, 110);
const excel: Rujukan = { judul: 'Microsoft Support: indeks fungsi Excel', url: 'https://support.microsoft.com/id-id/excel/excel-functions-alphabetical' };
type Isi = Omit<Tugas, 'versi' | 'kompetensi'> & { kompetensi?: Tugas['kompetensi'] };
const tg = (t: Isi): Tugas => ({ versi: 1, kompetensi: 'navigasi', ...t });

const hari: Hari = {
  hari: 1, kasus: 'Kios pertama', mode: 'latihan',
  cerita: 'Bu Ratna baru membuka kios kecil di depan rumah. Selama ini harga barang hanya diingat. Hari ini kamu membantunya memindahkan harga ke lembar kerja.',
  refleksi: ['Bagaimana caramu menemukan sel B2 kalau tidak ada bingkai bantuan?', 'Apa yang kamu lakukan kalau salah ketik?'],
  bukti: tg({
    id: 'h01-bukti', jenis: 'bukti', kompetensi: 'masukan', judul: 'Kopi di tempat yang tepat', perintah: 'Tulis Kopi di B2, batalkan, lalu masukkan lagi. Judul di B1 jangan berubah.',
    situasi: 'Bu Ratna ingin yakin kamu bisa memperbaiki salah ketik tanpa merusak judul.',
    buku: satu('Stok', { A1: j('No'), B1: j('Nama barang'), A2: 1 }, 60, 140), mulaiDi: 'A1',
    cek: [{ c: 'tetap', di: 'A1:B1' }, { c: 'nilai', di: 'B2', harap: 'Kopi', longgar: true }, { c: 'jejak', aksi: ['urungkan'], pesan: 'Isinya sudah benar. Sekarang tunjukkan juga caramu membatalkan, lalu masukkan lagi.' }],
    hint: ['Cari kolom B dulu, lalu turun ke baris 2.', 'B1 berisi judul. Tujuanmu tepat di bawahnya.', 'Ketik, tekan Enter, lalu cari tombol Batalkan (Ctrl+Z).', 'Contoh lain: tulis Gula di D5, tekan Enter, tekan Batalkan sampai D5 kosong, lalu tulis Gula lagi.', 'Pilih `B2`, ketik Kopi, tekan Enter. Tekan Batalkan. Pilih `B2` lagi, ketik Kopi, tekan Enter.'],
    solusi: { aksi: [{ t: 'isi', di: 'B2', ketik: 'Kopi' }, { t: 'urungkan' }, { t: 'isi', di: 'B2', ketik: 'Kopi' }], alasan: 'Batalkan mengembalikan lembar ke keadaan sebelum ketikan terakhir, jadi salah ketik tidak perlu ditakuti.' },
    alternatif: [[{ t: 'isi', di: 'B2', ketik: 'Kopi' }, { t: 'urungkan' }, { t: 'ulangi' }]],
    keliru: [
      { aksi: [{ t: 'isi', di: 'B1', ketik: 'Kopi' }], kode: 'judul-tertimpa', umpan: 'Kopi masuk ke B1 dan menggantikan judul “Nama barang”. Tekan Batalkan, lalu pilih kotak satu baris di bawahnya.', bukti: 'B1' },
      { aksi: [{ t: 'isi', di: 'A2', ketik: 'Kopi' }], kode: 'sel-salah', umpan: 'Kopi ada di A2, kolom nomor. Tekan Batalkan, lalu geser satu kolom ke kanan.', bukti: 'A2' },
    ],
  }),
  pelajaran: [
    {
      id: 'h01-p1', versi: 1, hari: 1, urut: 1, topik: 'Kenali buku kerja', judul: 'Isi harga pertamamu', kompetensi: 'masukan', prasyarat: [], tujuan: 'Memilih sel yang diminta lalu mengisi angka di sana', menit: 8,
      masalah: 'Harga roti Bu Ratna Rp8.000. Di mana angka itu harus ditulis?',
      istilah: [{ istilah: 'Sel', arti: 'Satu kotak tempat menyimpan satu isi', letak: 'Setiap kotak di lembar' }, { istilah: 'Buku kerja', arti: 'Satu berkas Excel, seperti buku tulis berisi beberapa halaman', letak: 'Seluruh berkas yang sedang dibuka' }],
      jelas: ['Kotak di lembar ini disebut **sel**. Huruf di atas menunjukkan kolom. Angka di kiri menunjukkan baris.', 'Baris pertama biasanya berisi judul: Barang dan Harga. Data ditulis di bawahnya. Coba ketuk kotak di bawah Harga.'],
      demo: { buku: satu('Contoh', { A1: j('Barang'), B1: j('Harga'), A2: 'Sabun', B2: uang() }, 120, 110), langkah: [{ kata: 'Sabun ada di baris 2.', sorot: 'A2' }, { kata: 'Harga ada di kolom B.', sorot: 'B1' }, { kata: 'Keduanya bertemu di sel ini.', aksi: { t: 'pilih', di: 'B2' }, sorot: 'B2', tanya: 'Di kotak mana harga sabun ditulis?' }, { kata: 'Ketik 5000, lalu tekan Enter. Sel ini sudah disiapkan untuk menampilkan Rupiah.', aksi: { t: 'isi', di: 'B2', ketik: '5000' }, sorot: 'B2' }] },
      tugas: [
        tg({ id: 'h01-p1-a', jenis: 'dipandu', kompetensi: 'masukan', judul: 'Harga roti', perintah: 'Ketuk kotak di bawah Harga yang sejajar dengan Roti, ketik 8000, lalu tekan Enter.', situasi: 'Harga roti Rp8.000.', buku: kios(), mulaiDi: 'A1',
          cek: [{ c: 'tetap', di: 'A1:B1' }, { c: 'tetap', di: 'A2' }, { c: 'nilai', di: 'B2', harap: 8000 }],
          hint: ['Cari dulu tulisan Roti.', 'Dari Roti, geser satu kotak ke kanan.', 'Kotaknya ada di kolom B, baris 2.', 'Contoh lain: harga di sebelah kanan Sabun (A2) ditulis di B2, bukan di B1 yang berisi judul.', 'Pilih `B2`, ketik 8000, tekan Enter.'],
          solusi: { aksi: [{ t: 'pilih', di: 'B2' }, { t: 'isi', di: 'B2', ketik: '8000' }], alasan: 'Roti ada di baris 2 dan Harga ada di kolom B, jadi harganya ditulis di B2.' },
          keliru: [
            { aksi: [{ t: 'isi', di: 'B1', ketik: '8000' }], kode: 'judul-tertimpa', umpan: 'Angkanya masuk ke B1, baris yang menyimpan judul Harga. Tekan Batalkan, lalu pilih kotak tepat di bawahnya.', bukti: 'B1' },
            { aksi: [{ t: 'isi', di: 'A2', ketik: '8000' }], kode: 'sel-salah', umpan: 'Angkanya menggantikan tulisan Roti di A2. Tekan Batalkan. Posisi harga ada satu kolom ke kanan.', bukti: 'A2' },
            { aksi: [{ t: 'isi', di: 'B2', ketik: 'Rp8.000' }], kode: 'tipe-teks', umpan: 'B2 sekarang berisi tulisan “Rp8.000”, bukan angka. Ketik angkanya saja tanpa Rp. Tampilan Rupiah sudah disiapkan.', bukti: 'B2' },
          ] }),
        tg({ id: 'h01-p1-b', jenis: 'mandiri', kompetensi: 'masukan', judul: 'Kolomnya bertukar', perintah: 'Harga teh Rp5.000. Tulis di tempat yang benar.', situasi: 'Di lembar ini posisi kolomnya berbeda. Baca judulnya dulu.', buku: satu('Minuman', { A1: j('Harga'), B1: j('Barang'), A2: uang(3000), B2: 'Air mineral', A3: uang(), B3: 'Teh' }, 110, 130), mulaiDi: 'B1',
          cek: [{ c: 'tetap', di: 'A1:B2' }, { c: 'tetap', di: 'B3' }, { c: 'nilai', di: 'A3', harap: 5000 }],
          hint: ['Baca judul kolom sebelum mengetik.', 'Cari baris Teh dulu.', 'Kali ini Harga ada di sebelah kiri Barang.', 'Contoh lain: bila Harga di kolom C dan Gula di baris 6, harga gula ditulis di C6.', 'Pilih `A3`, ketik 5000, tekan Enter.'],
          solusi: { aksi: [{ t: 'isi', di: 'A3', ketik: '5000' }], alasan: 'Judul menentukan arti kolom. Harga ada di kolom A dan Teh di baris 3, jadi tempatnya A3.' },
          keliru: [{ aksi: [{ t: 'isi', di: 'C3', ketik: '5000' }], kode: 'sel-salah', umpan: 'Angkanya ada di C3, kolom yang tidak punya judul. Lihat baris 1: di kolom mana tulisan Harga?', bukti: 'C3' }, { aksi: [{ t: 'isi', di: 'A2', ketik: '5000' }], kode: 'data-berubah', umpan: 'Harga air mineral di A2 ikut berubah. Tekan Batalkan, lalu cari baris yang berisi Teh.', bukti: 'A2' }],
          varian: [{ nama: 'Alat tulis', situasi: 'Harga pensil Rp5.000. Baca judul kolomnya dulu.', ubah: { B2: 'Buku', B3: 'Pensil', A2: 6000 } }] }),
        tg({ id: 'h01-p1-c', jenis: 'transfer', kompetensi: 'masukan', judul: 'Jumlah kursi', perintah: 'Ruang Melati punya 24 kursi. Catat di daftar ini.', situasi: 'Kali ini bukan harga. Judul ada di baris 3 karena bagian atas dipakai untuk nama daftar.', buku: satu('Ruang', { A1: j('Daftar ruang rapat'), B3: j('Ruang'), C3: j('Lantai'), D3: j('Kursi'), B4: 'Anggrek', C4: 1, D4: 12, B5: 'Melati', C5: 2 }, 60, 110, 80, 80), mulaiDi: 'A1',
          cek: [{ c: 'tetap', di: 'A1:D4' }, { c: 'tetap', di: 'B5:C5' }, { c: 'nilai', di: 'D5', harap: 24 }],
          hint: ['Cari dua hal: baris Melati dan kolom Kursi.', 'Judul daftar ini ada di baris 3.', 'Dari Melati, lewati kolom Lantai.', 'Contoh lain: kursi untuk Anggrek (baris 4) ada di D4.', 'Pilih `D5`, ketik 24, tekan Enter.'],
          solusi: { aksi: [{ t: 'isi', di: 'D5', ketik: '24' }], alasan: 'Melati ada di baris 5 dan Kursi di kolom D.' },
          keliru: [{ aksi: [{ t: 'isi', di: 'C5', ketik: '24' }], kode: 'sel-salah', umpan: 'C5 adalah nomor lantai Melati. Tekan Batalkan, lalu geser satu kolom ke kanan.', bukti: 'C5' }] }),
      ],
      kuis: [
        { id: 'h01-p1-k1', versi: 1, kompetensi: 'navigasi', tanya: 'Apa yang disebut sel?', opsi: [{ teks: 'Satu kotak di lembar', benar: true, alasan: 'Benar. Satu kotak menyimpan satu isi.' }, { teks: 'Seluruh kolom B', alasan: 'Itu kolom, yaitu banyak sel yang berderet ke bawah.' }, { teks: 'Berkas Excel yang dibuka', alasan: 'Itu buku kerja.' }] },
        { id: 'h01-p1-k2', versi: 1, kompetensi: 'masukan', tanya: 'Kenapa angka 8000 diketik tanpa Rp?', opsi: [{ teks: 'Supaya tetap bisa dihitung', benar: true, alasan: 'Benar. Rp cukup menjadi tampilan, isinya tetap angka.' }, { teks: 'Karena huruf tidak boleh ada di sel', alasan: 'Huruf boleh, misalnya nama barang. Masalahnya, teks tidak bisa dijumlahkan.' }, { teks: 'Supaya ketikannya lebih pendek', alasan: 'Itu bonus kecil. Alasan utamanya soal perhitungan.' }] },
      ], rujukan: [excel], diExcel: 'Di Excel, sel dipilih dengan klik atau tombol panah. Enter menyimpan isi lalu turun satu baris.',
    },
    {
      id: 'h01-p2', versi: 1, hari: 1, urut: 2, topik: 'Buka lembar', judul: 'Pindah antarlembar', kompetensi: 'navigasi', prasyarat: ['h01-p1'], tujuan: 'Membuka lembar yang tepat lewat tab di bawah', menit: 7,
      masalah: 'Bu Ratna memisahkan makanan dan minuman. Bagaimana cara pindah halamannya?',
      istilah: [{ istilah: 'Lembar', arti: 'Satu halaman di dalam buku kerja', letak: 'Nama lembar ada di tab bagian bawah' }],
      jelas: ['Satu buku kerja bisa punya beberapa **lembar**, seperti halaman di buku tulis.', 'Namanya ada di tab bagian bawah. Ketuk tab untuk membukanya. Isi lembar lain tetap tersimpan.'],
      demo: { buku: bukuDari({ Senin: { A1: 'Catatan Senin' }, Selasa: { A1: 'Catatan Selasa' } }), langkah: [{ kata: 'Sekarang yang terbuka lembar Senin.', sorot: 'A1' }, { kata: 'Ketuk tab Selasa di bawah. Isinya berganti.', aksi: { t: 'lembarAktif', nama: 'Selasa' }, sorot: 'A1', tanya: 'Apakah catatan Senin hilang?' }, { kata: 'Kembali ke Senin. Catatannya masih ada.', aksi: { t: 'lembarAktif', nama: 'Senin' }, sorot: 'A1' }] },
      tugas: [
        tg({ id: 'h01-p2-a', jenis: 'dipandu', judul: 'Buka Minuman', perintah: 'Buka lembar Minuman lewat tab di bawah.', buku: bukuDari({ Makanan: { A1: j('Barang'), A2: 'Roti' }, Minuman: { A1: j('Barang'), A2: 'Teh' } }), mulaiDi: 'A1',
          cek: [{ c: 'lembar', ada: ['Makanan', 'Minuman'], aktif: 'Minuman' }], hint: ['Lihat bagian paling bawah lembar.', 'Di sana ada dua nama.', 'Nama yang menyala adalah lembar yang terbuka.', 'Contoh lain: untuk membuka lembar Selasa, ketuk tab bertulisan Selasa.', 'Ketuk tab **Minuman**.'],
          solusi: { aksi: [{ t: 'lembarAktif', nama: 'Minuman' }], alasan: 'Tab di bawah dipakai untuk berpindah lembar.' },
          keliru: [{ aksi: [{ t: 'lembarBaru', nama: 'Lembar3' }], kode: 'lain', umpan: 'Yang terbuka lembar baru yang kosong. Tab Minuman sudah tersedia di sebelahnya. Ketuk tab itu.' }] }),
        tg({ id: 'h01-p2-b', jenis: 'mandiri', judul: 'Catat di lembar lain', perintah: 'Harga pel Rp15.000. Catat di lembar Kebersihan.', situasi: 'Yang sedang terbuka lembar Makanan.', buku: bukuDari({ Makanan: { A1: j('Barang'), B1: j('Harga'), A2: 'Biskuit', B2: uang(9000) }, Kebersihan: { A1: j('Barang'), B1: j('Harga'), A2: 'Pel', B2: uang() } }),
          cek: [{ c: 'tetap', di: 'Makanan!A1:B5' }, { c: 'tetap', di: 'Kebersihan!A1:B1' }, { c: 'nilai', di: 'Kebersihan!B2', harap: 15000 }], hint: ['Periksa lembar mana yang sedang terbuka.', 'Pindah lembar dulu, baru mengetik.', 'Di lembar Kebersihan, cari baris Pel.', 'Contoh lain: harga teh dicatat di lembar Minuman, bukan di lembar Makanan.', 'Ketuk tab **Kebersihan**, pilih `B2`, ketik 15000, tekan Enter.'],
          solusi: { aksi: [{ t: 'lembarAktif', nama: 'Kebersihan' }, { t: 'isi', di: 'B2', ketik: '15000' }], alasan: 'Setiap lembar punya B2 sendiri, jadi lembarnya harus benar dulu.' },
          keliru: [{ aksi: [{ t: 'isi', di: 'B2', ketik: '15000' }], kode: 'data-berubah', umpan: 'Harga Biskuit di lembar Makanan yang berubah. Tekan Batalkan, lalu pindah lembar lewat tab di bawah.', bukti: 'Makanan!B2' }],
          varian: [{ nama: 'Sapu', situasi: 'Kali ini barangnya sapu, harganya juga Rp15.000.', ubah: { 'Kebersihan!A2': 'Sapu', 'Makanan!A2': 'Keripik' } }] }),
        tg({ id: 'h01-p2-c', jenis: 'transfer', judul: 'Salin nomor antarlembar', perintah: 'Lihat nomor meja Dimas di lembar Meja, lalu tulis di C3 pada lembar Tamu.', situasi: 'Kamu membantu daftar tamu acara kantor.', buku: bukuDari({ Tamu: { A1: j('Nama'), B1: j('Bagian'), C1: j('Meja'), A2: 'Sari', B2: 'Gudang', C2: 4, A3: 'Dimas', B3: 'Kasir' }, Meja: { B2: j('Meja'), C2: j('Nama'), B3: 4, C3: 'Sari', B4: 7, C4: 'Dimas' } }),
          cek: [{ c: 'tetap', di: 'Meja!A1:C5' }, { c: 'tetap', di: 'Tamu!A1:C2' }, { c: 'nilai', di: 'Tamu!C3', harap: 7 }], hint: ['Jawabannya ada di lembar lain.', 'Buka lembar Meja dan cari nama Dimas.', 'Nomornya ada di kiri nama. Ingat angkanya, lalu kembali ke Tamu.', 'Contoh lain: Sari ada di baris 3 lembar Meja, nomor mejanya 4.', 'Buka **Meja**, lihat angka 7. Buka **Tamu**, pilih `C3`, ketik 7.'],
          solusi: { aksi: [{ t: 'lembarAktif', nama: 'Meja' }, { t: 'lembarAktif', nama: 'Tamu' }, { t: 'isi', di: 'C3', ketik: '7' }], alasan: 'Data di lembar berbeda bisa saling melengkapi. Nanti kamu belajar menyambungkannya dengan rumus.' },
          keliru: [{ aksi: [{ t: 'isi', di: 'C3', ketik: '4' }], kode: 'nilai-salah', umpan: 'Angka 4 di C3 adalah meja Sari. Buka lembar Meja, lalu lihat baris yang berisi Dimas.', bukti: 'Tamu!C3' }] }),
      ],
      kuis: [
        { id: 'h01-p2-k1', versi: 1, kompetensi: 'navigasi', tanya: 'Kamu pindah dari lembar Senin ke Selasa. Apa yang terjadi pada isi Senin?', opsi: [{ teks: 'Tetap ada', benar: true, alasan: 'Benar. Pindah lembar hanya mengganti yang terlihat.' }, { teks: 'Terhapus', alasan: 'Tidak. Buka lagi tab Senin dan isinya masih ada.' }, { teks: 'Ikut pindah ke Selasa', alasan: 'Setiap lembar punya isi sendiri.' }] },
        { id: 'h01-p2-k2', versi: 1, kompetensi: 'navigasi', tanya: 'Dua lembar sama-sama punya sel B2. Apakah isinya harus sama?', opsi: [{ teks: 'Tidak, masing-masing berdiri sendiri', benar: true, alasan: 'Benar. Karena itu nama lembar perlu diperhatikan.' }, { teks: 'Ya, alamatnya sama', alasan: 'Alamatnya sama, tetapi lembarnya berbeda.' }, { teks: 'Ya, kalau buku kerjanya sama', alasan: 'Dalam satu buku pun tiap lembar punya B2 sendiri.' }] },
      ], rujukan: [excel], diExcel: 'Di Excel Windows, Ctrl+Page Down dan Ctrl+Page Up juga memindahkan lembar.',
    },
    {
      id: 'h01-p3', versi: 1, hari: 1, urut: 3, topik: 'Temukan kepala kolom', judul: 'Huruf di atas, angka di kiri', kompetensi: 'navigasi', prasyarat: ['h01-p2'], tujuan: 'Menemukan kolom dan baris lewat huruf dan angkanya', menit: 7,
      masalah: 'Bu Ratna menelepon: “Tolong lihat kolom C.” Yang mana?',
      istilah: [{ istilah: 'Kepala kolom', arti: 'Huruf yang menjadi nama kolom', letak: 'Baris huruf A, B, C di atas lembar' }, { istilah: 'Kepala baris', arti: 'Angka yang menjadi nomor baris', letak: 'Deret angka di sisi kiri lembar' }],
      jelas: ['Huruf A, B, C di atas adalah **kepala kolom**. Mengetuknya memilih seluruh kolom.', 'Jangan tertukar dengan judul data seperti Harga. Judul data ada di dalam sel dan bisa kamu ganti, sedangkan huruf kolom sudah tetap.'],
      demo: { buku: satu('Contoh', { A1: j('Nama'), B1: j('Kota'), C1: j('Telepon'), A2: 'Rani', B2: 'Solo' }, 90, 90, 100), langkah: [{ kata: 'Kota adalah judul data. Letaknya di dalam sel B1.', sorot: 'B1' }, { kata: 'Huruf B di atasnya adalah kepala kolom. Ketuk, dan seluruh kolom terpilih.', aksi: { t: 'pilih', di: 'B:B' }, sorot: 'B1:B8', tanya: 'Apa yang terpilih jika huruf B diketuk?' }] },
      tugas: [
        tg({ id: 'h01-p3-a', jenis: 'dipandu', judul: 'Pilih kolom C', perintah: 'Ketuk huruf C di atas lembar sampai seluruh kolom terpilih.', buku: satu('Harga', { A1: j('Barang'), B1: j('Isi'), C1: j('Harga'), A2: 'Beras', B2: '5 kg', C2: uang(72000) }, 100, 80, 100), mulaiDi: 'A1',
          cek: [{ c: 'pilihan', di: 'C:C' }], hint: ['Lihat deretan huruf paling atas.', 'Hurufnya berada di luar kotak data.', 'Cari huruf ketiga dari kiri.', 'Contoh lain: mengetuk huruf A memilih seluruh kolom Barang.', 'Ketuk kepala kolom **C**.'],
          solusi: { aksi: [{ t: 'pilih', di: 'C:C' }], alasan: 'Kepala kolom mewakili semua sel di bawahnya.' }, keliru: [{ aksi: [{ t: 'pilih', di: 'C1' }], kode: 'sel-salah', umpan: 'Yang terpilih hanya sel C1, tempat judul Harga. Ketuk huruf C yang ada tepat di atasnya.', bukti: 'C1' }] }),
        tg({ id: 'h01-p3-b', jenis: 'mandiri', judul: 'Cari kolom dari artinya', perintah: 'Pilih seluruh kolom yang berisi nomor telepon.', situasi: 'Kali ini hurufnya tidak disebut.', buku: satu('Pemasok', { A1: j('Kode'), B1: j('Pemasok'), C1: j('Kota'), D1: j('Telepon'), A2: 'P1', B2: 'Toko Sumber', C2: 'Bogor', D2: '0251-000111' }, 70, 120, 80, 120), mulaiDi: 'A1',
          cek: [{ c: 'pilihan', di: 'D:D' }], hint: ['Baca judul data di baris 1.', 'Temukan tulisan Telepon.', 'Lihat huruf tepat di atas tulisan itu.', 'Contoh lain: judul Kota ada di C1, jadi kolomnya C.', 'Ketuk kepala kolom **D**.'],
          solusi: { aksi: [{ t: 'pilih', di: 'D:D' }], alasan: 'Telepon ada di D1, jadi semua nomornya berada di kolom D.' }, keliru: [{ aksi: [{ t: 'pilih', di: 'C:C' }], kode: 'sel-salah', umpan: 'Kolom C berisi Kota. Baca lagi baris 1 dan cari tulisan Telepon.', bukti: 'C1' }],
          varian: [{ nama: 'Daftar kurir', situasi: 'Daftarnya sekarang berisi kurir.', ubah: { B1: 'Kurir', B2: 'Antar Cepat', C1: 'Wilayah', C2: 'Depok', D2: '021-000222' } }] }),
        tg({ id: 'h01-p3-c', jenis: 'transfer', judul: 'Baris milik Tono', perintah: 'Pilih seluruh baris milik Tono.', situasi: 'Sekarang yang dipilih baris. Nomornya ada di kiri.', buku: satu('Piket', { A1: j('Hari'), B1: j('Petugas'), A2: 'Senin', B2: 'Lina', A3: 'Selasa', B3: 'Tono', A4: 'Rabu', B4: 'Wati' }, 90, 100), mulaiDi: 'A1',
          cek: [{ c: 'pilihan', di: '3:3' }], hint: ['Cari nama Tono.', 'Lihat angka paling kiri yang sejajar dengannya.', 'Ketuk angkanya, bukan sel Tono.', 'Contoh lain: Lina ada di baris 2, jadi yang diketuk angka 2.', 'Ketuk kepala baris **3**.'],
          solusi: { aksi: [{ t: 'pilih', di: '3:3' }], alasan: 'Kepala baris memilih semua sel yang sejajar.' }, keliru: [{ aksi: [{ t: 'pilih', di: 'B3' }], kode: 'sel-salah', umpan: 'Sel Tono (B3) sudah ketemu, tetapi baru satu kotak yang terpilih. Ketuk angka 3 di sisi kiri.', bukti: 'B3' }] }),
      ],
      kuis: [
        { id: 'h01-p3-k1', versi: 1, kompetensi: 'navigasi', tanya: 'Apa beda huruf B di atas lembar dengan tulisan Harga di B1?', opsi: [{ teks: 'Huruf B nama kolom, Harga adalah isi sel', benar: true, alasan: 'Benar. Isi sel bisa diganti, huruf kolom tidak.' }, { teks: 'Keduanya isi sel', alasan: 'Huruf B berada di luar sel.' }, { teks: 'Keduanya nama kolom dari Excel', alasan: 'Harga ditulis oleh orang yang membuat daftar.' }] },
        { id: 'h01-p3-k2', versi: 1, kompetensi: 'navigasi', tanya: 'Angka 5 di sisi kiri lembar berarti apa?', opsi: [{ teks: 'Nomor baris', benar: true, alasan: 'Benar. Semua sel yang sejajar ada di baris 5.' }, { teks: 'Ada lima barang', alasan: 'Nomor itu selalu ada, walau lembarnya kosong.' }, { teks: 'Nomor lembar', alasan: 'Lembar dikenali dari nama di tab bawah.' }] },
      ], rujukan: [excel],
    },
    {
      id: 'h01-p4', versi: 1, hari: 1, urut: 4, topik: 'Klik sel B2', judul: 'Gabungkan huruf dan angka', kompetensi: 'navigasi', prasyarat: ['h01-p3'], tujuan: 'Memilih sel dari alamatnya tanpa bingkai bantuan', menit: 7,
      masalah: 'Pesan dari Bu Ratna hanya dua karakter: “Cek B2”.',
      istilah: [{ istilah: 'Alamat sel', arti: 'Huruf kolom diikuti nomor baris', letak: 'Tampil di kotak kecil di kiri bilah rumus' }],
      jelas: ['Alamat sel dibaca kolom dulu, baru baris. `B2` berarti kolom B, baris 2.', 'Setelah memilih sel, cocokkan dengan alamat yang tampil di atas lembar. Coba pilih satu sel dan lihat alamatnya.'],
      demo: { buku: satu('Contoh', { A1: j('Barang'), B1: j('Stok'), A2: 'Lilin', B2: 6, A3: 'Korek', B3: 9 }, 100, 80), langkah: [{ kata: 'Mulai dari huruf B di atas.', sorot: 'B1' }, { kata: 'Turun ke baris 3.', sorot: 'B3', tanya: 'Apa alamat sel ini?' }, { kata: 'Sel ini B3. Isinya stok korek, 9 buah.', aksi: { t: 'pilih', di: 'B3' }, sorot: 'B3' }] },
      tugas: [
        tg({ id: 'h01-p4-a', jenis: 'dipandu', judul: 'Temukan B2', perintah: 'Pilih sel B2.', buku: satu('Stok', { A1: j('Barang'), B1: j('Stok'), C1: j('Rak'), A2: 'Gula', B2: 12, C2: 'R1', A3: 'Garam', B3: 20, C3: 'R2' }, 100, 80, 70), mulaiDi: 'A1',
          cek: [{ c: 'pilihan', di: 'B2' }], hint: ['Pisahkan: B lalu 2.', 'B adalah kolom kedua dari kiri.', 'Dari B, turun ke baris 2.', 'Contoh lain: C3 adalah kolom C, baris 3, isinya R2.', 'Ketuk sel yang berisi 12.'],
          solusi: { aksi: [{ t: 'pilih', di: 'B2' }], alasan: 'Kolom B bertemu baris 2 di sel berisi 12.' }, keliru: [{ aksi: [{ t: 'pilih', di: 'B1' }], kode: 'sel-salah', umpan: 'Kolomnya sudah benar, tetapi B1 ada di baris 1. Turun satu baris.', bukti: 'B1' }, { aksi: [{ t: 'pilih', di: 'A2' }], kode: 'sel-salah', umpan: 'Barisnya sudah benar, tetapi A2 ada di kolom A. Geser satu kolom ke kanan.', bukti: 'A2' }] }),
        tg({ id: 'h01-p4-b', jenis: 'mandiri', judul: 'Lembar kosong', perintah: 'Lembar ini kosong. Pilih sel D6.', situasi: 'Tidak ada data yang bisa dijadikan patokan. Pakai huruf dan angkanya saja.', buku: bukuDari({ Kosong: {} }), mulaiDi: 'A1',
          cek: [{ c: 'pilihan', di: 'D6' }, { c: 'kosong', di: 'A1:H12' }], hint: ['Mulai dari huruf di atas.', 'Cari kolom D.', 'Turun sampai sejajar dengan angka 6.', 'Contoh lain: untuk C4, cari kolom C lalu turun ke baris 4.', 'Pilih `D6`. Kotak alamat akan menampilkan D6.'],
          solusi: { aksi: [{ t: 'pilih', di: 'D6' }], alasan: 'Alamat sel berlaku walau lembarnya kosong.' }, keliru: [{ aksi: [{ t: 'pilih', di: 'F4' }], kode: 'sel-salah', umpan: 'F4 adalah kolom F, baris 4. D huruf keempat dan 6 nomor barisnya, jadi posisinya tertukar.', bukti: 'F4' }, { aksi: [{ t: 'isi', di: 'D6', ketik: 'D6' }], kode: 'lain', umpan: 'D6 cukup dipilih, tidak perlu diisi. Tekan Batalkan supaya lembarnya kosong lagi.', bukti: 'D6' }],
          varian: [{ nama: 'Ada catatan', situasi: 'Ada satu catatan di J1. Abaikan saja.', ubah: { J1: 'Catatan' } }] }),
        tg({ id: 'h01-p4-c', jenis: 'transfer', judul: 'Baca pesan gudang', perintah: 'Pesan gudang: “C4 harusnya 18.” Perbaiki isinya.', buku: satu('Gudang', { B2: j('Barang'), C2: j('Dus'), D2: j('Rak'), B3: 'Sabun', C3: 10, D3: 'A', B4: 'Sampo', C4: 81, D4: 'B', B5: 'Tisu', C5: 30, D5: 'B' }, 50, 100, 70, 70), mulaiDi: 'B2',
          cek: [{ c: 'tetap', di: 'B2:D3' }, { c: 'tetap', di: 'B4' }, { c: 'tetap', di: 'D4' }, { c: 'tetap', di: 'B5:D5' }, { c: 'nilai', di: 'C4', harap: 18 }], hint: ['Kolom dulu, baru baris.', 'Di C4 sekarang tertulis 81.', 'Pilih selnya, lalu langsung ketik angka baru.', 'Contoh lain: “D3 harusnya C” berarti isi rak Sabun diganti menjadi C.', 'Pilih `C4`, ketik 18, tekan Enter.'],
          solusi: { aksi: [{ t: 'isi', di: 'C4', ketik: '18' }], alasan: 'Mengetik di sel yang sudah berisi akan mengganti isi lamanya.' }, keliru: [{ aksi: [{ t: 'isi', di: 'C5', ketik: '18' }], kode: 'data-berubah', umpan: 'Yang berubah C5, jumlah Tisu. Tekan Batalkan, lalu cek angka baris di sisi kiri.', bukti: 'C5' }] }),
      ],
      kuis: [
        { id: 'h01-p4-k1', versi: 1, kompetensi: 'navigasi', tanya: 'Sel di kolom E baris 7 ditulis bagaimana?', opsi: [{ teks: 'E7', benar: true, alasan: 'Benar. Huruf kolom dulu, lalu nomor baris.' }, { teks: '7E', alasan: 'Urutannya terbalik. Kolom ditulis lebih dulu.' }, { teks: 'E:7', alasan: 'Titik dua dipakai untuk rentang beberapa sel. Itu dipelajari besok.' }] },
        { id: 'h01-p4-k2', versi: 1, kompetensi: 'navigasi', tanya: 'Dari B2 kamu pindah satu kolom ke kanan. Sekarang di mana?', opsi: [{ teks: 'C2', benar: true, alasan: 'Benar. Hurufnya berubah, barisnya tetap.' }, { teks: 'B3', alasan: 'Itu satu baris ke bawah.' }, { teks: 'A2', alasan: 'Itu satu kolom ke kiri.' }] },
      ], rujukan: [excel], diExcel: 'Di Excel, ketik alamat di Kotak Nama (kiri bilah rumus) lalu tekan Enter untuk melompat ke sel itu.',
    },
    {
      id: 'h01-p5', versi: 1, hari: 1, urut: 5, topik: 'Ketik dan batalkan', judul: 'Salah ketik itu wajar', kompetensi: 'masukan', prasyarat: ['h01-p4'], tujuan: 'Membatalkan dan mengulangi perubahan', menit: 8,
      masalah: 'Judul Harga tertimpa angka. Haruskah diketik ulang dari awal?',
      istilah: [{ istilah: 'Batalkan', arti: 'Mundur satu langkah', letak: 'Tombol panah melengkung ke kiri, atau Ctrl+Z' }, { istilah: 'Ulangi', arti: 'Maju lagi setelah membatalkan', letak: 'Tombol panah melengkung ke kanan, atau Ctrl+Y' }],
      jelas: ['**Batalkan** mengembalikan lembar ke keadaan sebelum perubahan terakhir. **Ulangi** memasang kembali yang baru dibatalkan.', 'Selama masih mengetik dan belum menekan Enter, tekan Esc untuk membuang ketikan. Coba ketik sesuatu, lalu tekan Esc.'],
      demo: { buku: satu('Contoh', { A1: j('Barang'), B1: j('Harga'), A2: 'Kecap', B2: uang() }, 110, 100), langkah: [{ kata: 'Angka tidak sengaja masuk ke B1. Judulnya hilang.', aksi: { t: 'isi', di: 'B1', ketik: '9000' }, sorot: 'B1', tanya: 'Apa langkah tercepat memperbaikinya?' }, { kata: 'Tekan Batalkan. Judul Harga kembali.', aksi: { t: 'urungkan' }, sorot: 'B1' }, { kata: 'Sekarang isi di tempat yang benar.', aksi: { t: 'isi', di: 'B2', ketik: '9000' }, sorot: 'B2' }] },
      tugas: [
        tg({ id: 'h01-p5-a', jenis: 'dipandu', kompetensi: 'masukan', judul: 'Tulis, lalu batalkan', perintah: 'Tulis Permen di A3, tekan Enter, lalu tekan Batalkan sampai A3 kosong lagi.', buku: satu('Kios', { A1: j('Barang'), A2: 'Roti' }, 120), mulaiDi: 'A3',
          cek: [{ c: 'tetap', di: 'A1:A3' }, { c: 'jejak', aksi: ['isi', 'urungkan'], pesan: 'A3 sudah kosong, tetapi langkah Batalkan belum terlihat. Tulis Permen, tekan Enter, lalu tekan Batalkan.' }], hint: ['Ada dua langkah: tulis, lalu mundur.', 'Tekan Enter dulu supaya ketikan tersimpan.', 'Cari tombol panah melengkung ke kiri.', 'Contoh lain: tulis Susu di C1, tekan Enter, tekan Ctrl+Z, dan C1 kosong lagi.', 'Pilih `A3`, ketik Permen, tekan Enter, lalu tekan Batalkan.'],
          solusi: { aksi: [{ t: 'isi', di: 'A3', ketik: 'Permen' }, { t: 'urungkan' }], alasan: 'Batalkan menghapus jejak perubahan terakhir, bukan hanya isi selnya.' },
          keliru: [{ aksi: [{ t: 'isi', di: 'A3', ketik: 'Permen' }], kode: 'lain', umpan: 'Permen masih ada di A3. Tinggal satu langkah: tekan Batalkan.', bukti: 'A3' }] }),
        tg({ id: 'h01-p5-b', jenis: 'mandiri', kompetensi: 'masukan', judul: 'Betulkan judul', perintah: 'Judul di C1 harus Jumlah. Perbaiki tanpa mengubah sel lain.', situasi: 'Rekan kerjamu salah ketik sebelum berkas dikirim, jadi tidak bisa dibatalkan lagi.', buku: satu('Belanja', { A1: j('Tanggal'), B1: j('Barang'), C1: j('Jumlha'), A2: 'Senin', B2: 'Tepung', C2: 3 }, 90, 100, 90), mulaiDi: 'A1',
          cek: [{ c: 'tetap', di: 'A1:B2' }, { c: 'tetap', di: 'C2' }, { c: 'nilai', di: 'C1', harap: 'Jumlah', longgar: true }], hint: ['Pilih sel yang salah dulu.', 'Kamu boleh mengetik ulang seluruh katanya.', 'Yang terakhir seharusnya “ah”, bukan “ha”.', 'Contoh lain: Barnag di B1 diganti dengan memilih B1 lalu mengetik Barang.', 'Pilih `C1`, ketik Jumlah, tekan Enter.'],
          solusi: { aksi: [{ t: 'isi', di: 'C1', ketik: 'Jumlah' }], alasan: 'Kalau tidak bisa dibatalkan, timpa isi selnya dengan yang benar.' },
          keliru: [{ aksi: [{ t: 'isi', di: 'C2', ketik: 'Jumlah' }], kode: 'data-berubah', umpan: 'Angka 3 di C2 tertimpa. Tekan Batalkan, lalu pilih sel judul satu baris di atasnya.', bukti: 'C2' }, { aksi: [{ t: 'hapusIsi', di: 'C1' }], kode: 'belum-diisi', umpan: 'C1 sekarang kosong. Ketik judul yang benar di sana.', bukti: 'C1' }],
          varian: [{ nama: 'Catatan masuk barang', situasi: 'Kali ini daftar barang masuk.', ubah: { B2: 'Minyak', C1: 'Jumalh', C2: 8 } }] }),
        tg({ id: 'h01-p5-c', jenis: 'transfer', kompetensi: 'masukan', judul: 'Berubah pikiran', perintah: 'Kosongkan B3, batalkan, lalu ulangi sampai B3 benar-benar kosong.', situasi: 'Jadwal Rabu dihapus. Atasanmu ragu, lalu yakin lagi.', buku: satu('Jadwal', { A1: j('Hari'), B1: j('Kegiatan'), A2: 'Selasa', B2: 'Rapat stok', A3: 'Rabu', B3: 'Pelatihan', A4: 'Kamis', B4: 'Kirim barang' }, 80, 130), mulaiDi: 'A1',
          cek: [{ c: 'tetap', di: 'A1:B2' }, { c: 'tetap', di: 'A3' }, { c: 'tetap', di: 'A4:B4' }, { c: 'kosong', di: 'B3' }, { c: 'jejak', aksi: ['urungkan', 'ulangi'], pesan: 'B3 sudah kosong. Coba juga Batalkan lalu Ulangi, supaya kamu melihat isinya kembali dan hilang lagi.' }], hint: ['Ada tiga langkah: kosongkan, batalkan, ulangi.', 'Pilih B3, lalu tekan Delete.', 'Ulangi adalah panah melengkung ke kanan.', 'Contoh lain: hapus isi B2, tekan Ctrl+Z, isinya kembali, tekan Ctrl+Y, isinya hilang lagi.', 'Pilih `B3`, tekan Delete, tekan Batalkan, lalu tekan Ulangi.'],
          solusi: { aksi: [{ t: 'hapusIsi', di: 'B3' }, { t: 'urungkan' }, { t: 'ulangi' }], alasan: 'Batalkan dan Ulangi berjalan mundur dan maju di riwayat yang sama.' },
          keliru: [{ aksi: [{ t: 'hapusIsi', di: 'B3' }, { t: 'urungkan' }], kode: 'lain', umpan: 'Pelatihan masih ada di B3 karena langkah terakhirmu Batalkan. Tekan Ulangi satu kali.', bukti: 'B3' }, { aksi: [{ t: 'hapusBaris', di: 3 }], kode: 'data-berubah', umpan: 'Seluruh baris Rabu ikut hilang dan Kamis naik. Tekan Batalkan, lalu kosongkan selnya saja.', bukti: 'A3' }] }),
      ],
      kuis: [
        { id: 'h01-p5-k1', versi: 1, kompetensi: 'masukan', tanya: 'Kamu baru saja menimpa sel yang salah. Apa langkah pertama?', opsi: [{ teks: 'Tekan Batalkan', benar: true, alasan: 'Benar. Isi lama langsung kembali.' }, { teks: 'Tutup berkas tanpa menyimpan', alasan: 'Pekerjaan lain yang sudah benar bisa ikut hilang.' }, { teks: 'Hapus barisnya', alasan: 'Itu malah menghilangkan lebih banyak data.' }] },
        { id: 'h01-p5-k2', versi: 1, kompetensi: 'masukan', tanya: 'Apa guna tombol Ulangi?', opsi: [{ teks: 'Memasang lagi yang baru dibatalkan', benar: true, alasan: 'Benar. Ulangi adalah kebalikan dari Batalkan.' }, { teks: 'Mengulang latihan dari awal', alasan: 'Di Excel, Ulangi hanya maju satu langkah di riwayat.' }, { teks: 'Menyalin isi sel ke bawah', alasan: 'Menyalin memakai Salin dan Tempel. Itu materi besok.' }] },
      ], rujukan: [excel], diExcel: 'Windows: Ctrl+Z dan Ctrl+Y. Mac: Cmd+Z dan Cmd+Y.',
    },
  ],
};
export default hari;
