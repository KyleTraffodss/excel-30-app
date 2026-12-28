import { kode, pilih, salah, susun, tabel, tetap, type Latihan } from './awal';

function cari(nama: string, daftar: string[], di: string, keliru: string, cariApa: string, jenis: 'sel'|'area'|'baris'): Latihan {
  const data = tabel(['Barang', 'Jumlah', 'Harga'], ...daftar.map((x, i) => [x, i + 1, 1500 + i * 1000]));
  const cara = jenis === 'sel' ? 'Ikuti huruf di atas dan nomor di kiri sampai keduanya bertemu.'
    : jenis === 'area' ? 'Pilih sudut kiri atas lalu seret sampai sudut kanan bawah. Periksa alamat pilihan di samping bilah rumus.'
      : 'Ketuk angka abu-abu di tepi kiri, di samping nama barang.';
  const aksi = jenis === 'baris' ? 'Ketuk nomor baris ' + di.split(':')[0] + '.' : jenis === 'sel' ? 'Ketuk sel ' + kode(di) + '.' : 'Seret dari ' + kode(di.split(':')[0]!) + ' sampai ' + kode(di.split(':')[1]!) + '.';
  return {
    nama, data, perintah: cariApa, cek: [{ c: 'pilihan', di }, tetap('A1:C5')], aksi: [pilih(di)],
    arah: 'Bagian mana yang perlu dipilih tanpa mengetik ke dalam sel?', cara, jawaban: aksi,
    ganti: { C2: 7200, B3: 8 },
    keliru: [salah(pilih(keliru), 'sel-salah', `Pilihanmu baru di ${kode(keliru)}. ${cara}`, keliru)],
  };
}
const pasar = ['Terigu', 'Telur', 'Gula', 'Mentega'];
const kantor = ['Pensil', 'Buku', 'Kertas', 'Spidol'];
const kebun = ['Bibit', 'Pupuk', 'Pot', 'Sekop'];

function salin(nama: string, daftar: string[], n: number): Latihan {
  const nilai = daftar.slice(0, n).map((x, i) => [x, i + 2]);
  const asal = 'A2:B' + (n + 1), hasil = 'D2:E' + (n + 1);
  return {
    nama, data: tabel(['Barang', 'Jumlah', null, 'Pesanan', 'Unit'], ...nilai),
    perintah: `Salin ${asal} ke ${hasil}. Pertahankan sumber dan semua judul.`,
    aksi: [{ t: 'salin', dari: asal, ke: 'D2' }],
    cek: [tetap('A1:E1'), tetap(asal), { c: 'nilai', di: hasil, harap: nilai }, { c: 'jejak', aksi: ['salin'], pesan: 'Pakai Salin lalu Tempel agar dua kolom berpindah bersamaan.' }],
    arah: 'Baris mana yang berisi barang pertama?', cara: 'Pilih seluruh blok data tanpa judul. Gunakan Salin lalu pilih sudut kiri atas tujuan.',
    jawaban: `Pilih ${kode(asal)}, tekan Salin, pilih ${kode('D2')} lalu tekan Tempel.`,
    ganti: { B2: 13, A3: 'Pita' },
    keliru: [salah({ t: 'salin', dari: asal, ke: 'D1' }, 'judul-tertimpa', 'Pesanan di D1 hilang. Batalkan, lalu tempel satu baris lebih rendah.', 'D1')],
  };
}

function lebar(nama: string, kolom: string, judul: string, px: number): Latihan {
  return {
    nama, data: { [kolom + '1']: judul, [kolom + '2']: 'Koperasi sekolah' }, lebar: { 0: 64, 1: 64, 2: 64 },
    perintah: `Lebarkan kolom ${kolom} menjadi paling sedikit ${px} piksel agar judul terbaca.`,
    aksi: [{ t: 'lebarKolom', kolom, px }], cek: [tetap('A1:C2'), { c: 'lebar', kolom, minPx: px }],
    arah: 'Kolom mana yang memuat judul terpotong?', cara: 'Pilih satu sel di kolom itu. Cari Lebar kolom dalam menu Lebar dan tinggi.',
    jawaban: `Pilih ${kolom}1, buka Lebar kolom, masukkan ${px} lalu terapkan.`, ganti: { [kolom + '2']: 'Toko Bu Sari' },
    keliru: [salah({ t: 'lebarKolom', kolom, px: 90 }, 'format-salah', `Kolom ${kolom} masih sempit. Naikkan angka piksel di Lebar kolom.`, kolom + '1')],
  };
}

export default susun(2, 'Sebelum ke pasar, Wati memeriksa daftar belanja. Ia ingin mengirim salinan pesanan kepada pemasok dan menyimpan daftar asli.', [
  {
    kompetensi: 'navigasi', tujuan: 'Menemukan satu nilai dari judul kolom dan nama barang.',
    masalah: 'Penjual menanyakan harga telur. Bagaimana menemukan kotaknya tanpa menebak?',
    istilah: ['Alamat sel', 'Pasangan huruf kolom dan nomor baris.', 'Penunjuk sel aktif di samping bilah rumus'],
    prinsip: 'Baca huruf kolom dahulu. Turun sampai nomor baris yang diminta lalu ketuk perpotongannya.',
    contoh: 'Contoh di lembar lain, kolom D dan baris 8 bertemu di `D8`.',
    latihan: [cari('Pasar', pasar, 'C3', 'B3', 'Pilih harga Telur di kolom C.', 'sel'), cari('Koperasi', kantor, 'B4', 'C4', 'Pilih jumlah Kertas.', 'sel'), cari('Kebun', kebun, 'A5', 'B5', 'Pilih sel yang berisi nama Sekop.', 'sel')],
    kuis: [
      ['Apa arti D7?', 'Kolom D baris 7', 'Huruf lalu nomor.', 'Kolom 7 baris D', 'Kolom memakai huruf.', 'Semua baris 7', 'D membatasi pilihan ke satu kolom.'],
      ['Dari B4, satu langkah ke kanan menuju mana?', 'C4', 'Kolom berikutnya C.', 'B5', 'Itu satu baris ke bawah.', 'A4', 'Itu satu kolom ke kiri.'],
    ], excel: 'Di Excel Windows, Mac, dan web, masukkan alamat di Kotak Nama lalu tekan Enter.',
  },
  {
    kompetensi: 'navigasi', tujuan: 'Memilih beberapa sel sebagai satu blok.',
    masalah: 'Wati hanya ingin menyalin data, tanpa judul kolom.',
    istilah: ['Rentang', 'Sekumpulan sel di antara dua sudut, termasuk kedua ujungnya.', 'Bingkai pilihan pada lembar'],
    prinsip: 'Tanda titik dua menghubungkan dua sudut rentang. Periksa kedua ujung sebelum melepas pilihan.',
    contoh: 'Rentang `C5:D6` berisi C5, D5, C6, dan D6. Seret dari C5 sampai D6.',
    latihan: [cari('Bahan kue', pasar, 'A2:B3', 'A2:B2', 'Pilih A2:B3 untuk dua barang pertama beserta jumlahnya.', 'area'), cari('Inventaris', kantor, 'B2:B5', 'B1:B5', 'Pilih semua jumlah tanpa judul di kolom B.', 'area'), cari('Peralatan', kebun, 'B4:C5', 'B4:C4', 'Pilih jumlah dan harga Pot serta Sekop.', 'area')],
    kuis: [
      ['Berapa sel di B2:C4?', '6', 'Dua kolom kali tiga baris.', '4', 'Baris terakhir ikut dihitung.', '3', 'Ada dua kolom.'],
      ['Mana rentang harga saja jika C1 adalah judul dan ada tiga barang?', 'C2:C4', 'Tiga harga mulai baris kedua.', 'C1:C4', 'Judul ikut.', 'B2:C4', 'Ada kolom tambahan.'],
    ], excel: 'Seret dari satu sudut ke sudut lain, atau tahan Shift saat memilih ujung kedua.',
  },
  {
    kompetensi: 'navigasi', tujuan: 'Menandai satu baris penuh melalui nomornya.',
    masalah: 'Wati perlu memeriksa seluruh catatan satu barang, termasuk kolom di luar layar.',
    istilah: ['Kepala baris', 'Nomor untuk memilih baris penuh.', 'Tepi kiri lembar'],
    prinsip: 'Nomor di kiri menandai baris dari kolom pertama sampai terakhir. Ketuk nomornya untuk memilih seluruh baris.',
    contoh: 'Untuk menandai transaksi pada baris 8, ketuk angka 8 di kiri. Pilihannya tertulis `8:8`.',
    latihan: [cari('Bahan', pasar, '4:4', 'A4', 'Pilih seluruh baris Gula lewat nomornya.', 'baris'), cari('Alat tulis', kantor, '3:3', 'A3:C3', 'Pilih seluruh baris Buku.', 'baris'), cari('Tanaman', kebun, '2:2', 'A2', 'Tandai baris Bibit hingga kolom paling akhir.', 'baris')],
    kuis: [
      ['Apa yang dipilih dengan mengetuk nomor 6?', 'Seluruh baris 6', 'Pilihan melintang ke kanan.', 'Hanya A6', 'Itu terjadi jika mengetuk sel A6.', 'Kolom F', 'Gunakan huruf F untuk kolom itu.'],
      ['Apa beda A3:C3 dan 3:3?', '3:3 lebih luas', 'Seluruh kolom pada baris itu masuk.', 'Sama', 'Rentang pertama berhenti di C.', 'A3:C3 lebih luas', 'Rentang itu hanya tiga sel.'],
    ], excel: 'Ketuk nomor baris. Di Excel Windows, Shift+Spasi juga memilih baris aktif.',
  },
  {
    kompetensi: 'masukan', tujuan: 'Menggandakan blok tanpa menimpa judul.',
    masalah: 'Bagaimana mengirim jumlah pesanan dan tetap menyimpan catatan awal?',
    istilah: ['Tempel', 'Menaruh salinan mulai dari sel tujuan.', 'Menu Salin dan tempel'],
    prinsip: 'Pilih blok sumber lalu tekan Salin. Pilih sudut kiri atas area tujuan dan tekan Tempel.',
    contoh: 'Menempelkan `B3:C4` mulai F5 akan mengisi `F5:G6`. Sisakan dua kolom dan dua baris.',
    latihan: [salin('Pesanan roti', pasar, 2), salin('Pesanan kantor', kantor, 3), salin('Pesanan bibit', kebun, 4)],
    kuis: [
      ['Mana yang menjaga sumber tetap utuh?', 'Salin', 'Sumber tetap ada setelah ditempel.', 'Potong', 'Sumber akan dipindah.', 'Hapus isi', 'Data sumber justru hilang.'],
      ['Dua kolom dan tiga baris ditempel mulai C2. Di mana ujungnya?', 'D4', 'C dan D, baris 2 sampai 4.', 'E5', 'Sel awal sudah termasuk.', 'C4', 'Ada dua kolom.'],
    ], excel: 'Gunakan Ctrl+C lalu Ctrl+V di Windows, atau Command+C lalu Command+V di Mac.',
  },
  {
    kompetensi: 'format', tujuan: 'Memperlebar kolom agar judul panjang terbaca.',
    masalah: 'Nama pemasok tampak terpotong di layar kecil.',
    istilah: ['Lebar kolom', 'Ruang mendatar untuk setiap sel dalam satu kolom.', 'Menu Lebar dan tinggi'],
    prinsip: 'Sesuaikan lebar lewat menu atau seret sisi kanan kepala kolom. Periksa judul dan baris terpanjang.',
    contoh: 'Jika nama di D2 terpotong, pilih D2 lalu coba lebar 180 piksel. Nilai di D2 tetap sama.',
    latihan: [lebar('Toko', 'A', 'Nama pemasok tetap', 165), lebar('Distribusi', 'B', 'Lokasi pengambilan', 180), lebar('Anggota', 'C', 'Nama penerima paket', 175)],
    kuis: [
      ['Apa yang berubah saat kolom dilebarkan?', 'Ruang tampil', 'Isi sel tetap.', 'Harga', 'Lebar tidak menghitung ulang nilai.', 'Nomor baris', 'Urutan data tetap.'],
      ['Kolom B terlalu sempit. Batas mana yang ditarik?', 'Antara B dan C', 'Itu sisi kanan B.', 'Antara A dan B', 'Itu mengubah A.', 'Antara baris 2 dan 3', 'Itu mengubah tinggi baris.'],
    ], excel: 'Klik dua kali batas kanan kepala kolom untuk menyesuaikan lebar otomatis. Excel bisa memakai satuan lebar berbeda.',
  },
], salin('Rekap belanja', ['Beras', 'Minyak', 'Teh', 'Susu'], 4), ['Bagaimana memeriksa bahwa semua barang tersalin?', 'Bagaimana memulihkan judul yang tertimpa?']);
