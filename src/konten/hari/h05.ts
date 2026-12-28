import { isi, kode, salah, susun, tabel, tetap, type Latihan } from './awal';
import { topik } from './pokok';
import { hitung } from './rumus';

function satu(nama: string, bidang: string, x: number): Latihan {
  return hitung({ nama, data: tabel([bidang, 'Laporan'], [x]), di: 'B2', perintah: `Tampilkan ${bidang} dari A2 di B2 memakai rumus agar otomatis mengikuti koreksi.`,
    rumus: '=A2', harap: x, ubah: { A2: x + 7 }, sesudah: x + 7, varian: { A2: x + 9 }, jaga: ['A1:B1', 'A2'], rujuk: ['A2'],
    arah: 'Sel mana yang menyimpan angka sumber?', cara: 'Mulai dengan = lalu tulis alamat di sebelah kiri.', salah: '=A1', umpan: 'B2 menampilkan judul. Arahkan rumus ke baris berisi angka.' });
}
function operasi(nama: string, judul: [string,string,string], a: number, b: number, op: '+'|'-'|'*'|'/'): Latihan {
  const hit = (x: number) => ({ '+': x + b, '-': x - b, '*': x * b, '/': x / b })[op];
  const kata = { '+': 'ditambah', '-': 'dikurangi', '*': 'dikali', '/': 'dibagi' }[op];
  return hitung({ nama, data: tabel(judul, [a,b]), di: 'C2', perintah: `Hitung ${judul[2]} di C2 dengan rumus ${judul[0]} ${kata} ${judul[1]}.`,
    rumus: '=A2' + op + 'B2', harap: hit(a), ubah: { A2: a * 2 }, sesudah: hit(a * 2), varian: { A2: a * 3 }, jaga: ['A1:C1','A2:B2'], rujuk: ['A2','B2'],
    arah: 'Apa hubungan kedua angka di kiri dengan hasil yang diminta?', cara: `Tempatkan tanda ${op} di antara dua alamat, dimulai dari A2.`,
    salah: op === '+' ? '=A2-B2' : '=A2+B2', umpan: `Tanda hitung di C2 tertukar. Baca kembali kata “${kata}”.` });
}
function urut(nama: string, banyak: number, harga: number, potong: number, perUnit: boolean): Latihan {
  const hit = (x: number) => x * harga - (perUnit ? x : 1) * potong;
  return hitung({ nama, data: tabel(['Unit','Harga','Diskon','Bayar'], [banyak,harga,potong]), di: 'D2',
    perintah: `Hitung Bayar di D2 memakai rumus. Diskon berupa nominal tetap ${perUnit ? 'untuk setiap unit' : 'sekali untuk seluruh pesanan'}.`,
    rumus: perUnit ? '=A2*(B2-C2)' : '=A2*B2-C2', harap: hit(banyak), ubah: { A2: 5 }, sesudah: hit(5), varian: { A2: 8 },
    jaga: ['A1:D1','A2:C2'], rujuk: ['A2:C2'], arah: 'Berapa kali potongan berlaku?', cara: perUnit ? 'Kurangi harga per unit di dalam kurung sebelum mengalikan.' : 'Kalikan jumlah dengan harga lalu kurangi potongan satu kali.',
    salah: perUnit ? '=A2*B2-C2' : '=A2*(B2-C2)', umpan: perUnit ? 'D2 hanya mengurangi satu potongan. Terapkan ke tiap unit.' : 'D2 mengurangi potongan berulang. Kurangi setelah perkalian.' });
}
function isiBawah(nama: string, barang: string[], diskon = false): Latihan {
  const nilai = [2, 3, 4], harga = [5000, 7000, 8000], pot = [1000, 2000, 500];
  const hasil = nilai.map((n, i) => n * harga[i]! - (diskon ? pot[i]! : 0));
  const data = tabel(['Barang', 'Unit','Harga', ...(diskon ? ['Potongan'] : []), 'Bayar'], ...barang.map((x, i) => [x, nilai[i]!, harga[i]!, ...(diskon ? [pot[i]!] : [])]));
  const kol = diskon ? 'E' : 'D', di = kol + '2', area = di + ':' + kol + '4', rumus = diskon ? '=B2*C2-D2' : '=B2*C2';
  return {
    nama, data, perintah: `Hitung Bayar di ${area} dengan rumus Unit kali Harga${diskon ? ' dikurangi potongan sekali per baris' : ''}. Isi sampai baris terakhir.`,
    aksi: [isi(di,rumus), { t: 'isiOtomatis', dari: di, ke: area }], ganti: { B3: 7 },
    cek: [tetap('A1:' + kol + '1'), tetap(diskon ? 'A2:D4' : 'A2:C4'), { c: 'nilai', di: area, harap: hasil }, { c: 'rumus', di: area, seragam: true }, { c: 'mutasi', di: area, ubah: { B2: 5, C3: 6000, B4: 6 }, harap: diskon ? [24000,16000,47500] : [25000,18000,48000] }],
    arah: 'Bagaimana menyalin pola baris pertama agar setiap baris menghitung barangnya sendiri?', cara: 'Buat dulu rumus pada baris 2. Pilih rentang hasil termasuk rumus tadi lalu gunakan Isi ke bawah.',
    jawaban: `Isi ${di} dengan ${kode(rumus)}. Pilih ${area}, lalu Lainnya dan Isi ke bawah.`,
    keliru: [salah(isi(di,rumus), 'rentang-kurang', 'Baru baris pertama yang terhitung. Perluas pilihan hingga baris terakhir lalu gunakan Isi ke bawah.', area),
      salah(isi(di,hasil[0]!), 'nilai-tempel', 'Angka pertama ditulis langsung. Gunakan alamat sel supaya hasil bisa dihitung ulang.', di)],
  };
}
const excel = 'Ketik tanda sama dengan di sel hasil. Gunakan bilah rumus untuk memeriksa alamat dan tanda hitung.';
export default susun(5, 'Warung menerima pesanan yang sering direvisi. Rani ingin jumlah bayar selalu mengikuti jumlah barang dan potongannya.', [
  topik('aritmetika', 'Merujuk sel lain lewat rumus.', 'Bagaimana menyamakan angka laporan dengan angka nota?',
    ['Rumus', 'Perintah hitung yang dapat merujuk isi sel.', 'Bilah rumus di atas lembar'],
    'Awali dengan tanda sama dengan lalu tulis alamat sumber. Tekan Enter dan bandingkan hasil dengan sumbernya.', 'Jika D5 berisi 23, `=D5` di E5 menghasilkan 23. Saat D5 berubah, E5 ikut berubah.',
    [satu('Nota','Harga',8500), satu('Gudang','Stok',24), satu('Kurir','Ongkir',9000)],
    ['Apa tanda awal rumus?', '=', 'Mengawali perhitungan.', '%', 'Menandai persen.', ':', 'Memisahkan ujung rentang.'],
    ['Jika A2 menjadi 40, berapa hasil `=A2`?', '40', 'Membaca nilai terkini.', '2', 'Itu nomor baris.', 'A2', 'Rumus mengambil isi.'], excel),
  topik('aritmetika', 'Menjumlahkan atau mengurangi dua nilai.', 'Uang diterima lebih besar daripada tagihan.',
    ['Operator', 'Tanda untuk operasi hitung.', 'Di antara dua alamat dalam rumus'],
    'Gabungkan nilai dengan +. Untuk mencari selisih, tulis nilai awal lalu kurangi dengan tanda -.', 'Jika D2 berisi 15 dan E2 berisi 4, `=D2-E2` menghasilkan 11.',
    [operasi('Kasir',['Tunai','Tagihan','Kembali'],50000,38000,'-'), operasi('Pengiriman',['Harga','Ongkir','Total'],60000,9000,'+'), operasi('Stok',['Awal','Terjual','Sisa'],35,17,'-')],
    ['Bagaimana menghitung sisa barang?', 'Awal dikurangi terjual', 'Penjualan mengurangi stok.', 'Awal ditambah terjual', 'Jumlah justru naik.', 'Terjual dikurangi awal', 'Urutannya terbalik.'],
    ['Dua biaya 12 dan 8 digabung menjadi berapa?', '20', '12 + 8.', '4', 'Itu selisihnya.', '96', 'Itu hasil kali.'], excel),
  topik('aritmetika', 'Menghitung nilai kelompok dan nilai per unit.', 'Satu faktur berisi beberapa paket identik.',
    ['Perkalian dan pembagian', 'Tanda bintang untuk kali, garis miring untuk bagi.', 'Pada rumus setelah alamat pertama'],
    'Kalikan jumlah dengan harga tiap barang. Bila yang diketahui adalah total, bagi dengan jumlah unit untuk mencari harga satuan.', 'Untuk tiga porsi masing-masing 9000, `=3*9000` menghasilkan 27000. `=27000/3` mengembalikan 9000.',
    [operasi('Makanan',['Unit','Harga','Subtotal'],3,4000,'*'), operasi('Minuman',['Total','Unit','Harga'],21000,3,'/'), operasi('Kemasan',['Dus','Isi per dus','Jumlah'],7,12,'*')],
    ['Operator untuk mengalikan dua sel?', '*', 'Tanda bintang berarti kali.', 'x', 'Huruf x bukan operator.', '/', 'Itu pembagian.'],
    ['Biaya 60000 dibagi 4 orang. Berapa tiap orang?', '15000', 'Total dibagi empat.', '240000', 'Itu hasil perkalian.', '60004', 'Itu hasil penjumlahan.'], excel),
  topik('aritmetika', 'Menentukan letak kurung menurut aturan potongan.', 'Diskon per barang berbeda dari diskon sekali per nota.',
    ['Tanda kurung', 'Penentu bagian yang dihitung lebih dahulu.', 'Mengapit bagian rumus'],
    'Perkalian berjalan sebelum pengurangan. Gunakan kurung jika selisih harga perlu dihitung lebih dulu.', 'Bandingkan `=3*10-2` yang menghasilkan 28 dengan `=3*(10-2)` yang menghasilkan 24.',
    [urut('Voucher',3,9000,2000,false), urut('Promosi',4,6000,500,true), urut('Sewa',2,35000,4000,false)],
    ['Berapa hasil `=2+3*4`?', '14', 'Kalikan dulu.', '20', 'Itu jika penjumlahan dikurung.', '24', 'Semua angka tidak dikalikan.'],
    ['Harga 20, dua unit, diskon 3 tiap unit. Total?', '34', '2 × (20 − 3).', '37', 'Diskon baru dipotong sekali.', '40', 'Diskon belum berlaku.'], excel),
  topik('aritmetika', 'Menyalin rumus ke setiap baris transaksi.', 'Kasir ingin menghindari pengetikan berulang.',
    ['Isi ke bawah', 'Menyalin baris atas ke bagian pilihan di bawahnya.', 'Lainnya lalu Isi otomatis'],
    'Tulis rumus pertama, pilih rentang beserta rumus itu lalu jalankan Isi ke bawah. Cek alamat di baris terakhir.', 'Rumus `=D4*E4` yang disalin satu baris ke bawah berubah menjadi `=D5*E5`.',
    [isiBawah('Sarapan',['Roti','Susu','Telur']), isiBawah('Kantin',['Teh','Nasi','Tempe']), isiBawah('Fotokopi',['Kertas','Jilid','Cetak'])],
    ['Apa yang disertakan saat memilih area Isi ke bawah?', 'Rumus pertama dan semua tujuan', 'Rumus berasal dari baris atas.', 'Hanya sel kosong', 'Tidak ada sumber rumus.', 'Judul sebagai baris atas', 'Judul akan tersalin.'],
    ['`=B3*C3` disalin dua baris ke bawah. Hasil rumus?', '`=B5*C5`', 'Nomor baris bertambah dua.', '`=B4*C4`', 'Itu hanya satu baris.', '`=D3*E3`', 'Itu geser ke kanan.'], 'Pilih rentang, lalu Beranda dan Isi ke Bawah. Di Windows gunakan Ctrl+D.'),
], isiBawah('Pesanan kelompok',['Bakso','Mie','Es'],true), ['Kapan potongan perlu dikalikan jumlah?', 'Bagaimana memeriksa sumber hitungan baris terakhir?']);
