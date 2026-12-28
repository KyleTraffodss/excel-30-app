import { isi, salah, susun, tabel, tetap, type Latihan } from './awal';
import { topik } from './pokok';
import { hitung } from './rumus';
import { proyek } from './proyek';

function catat(nama: string, uraian: string, nominal: number, masuk: boolean, tulis = true): Latihan {
  const di = masuk ? 'B3' : 'C3', lain = masuk ? 'C3' : 'B3';
  const awal = tulis ? [isi('A3',uraian)] : [];
  return {
    nama, data: tabel(['Uraian','Masuk','Keluar'],['Dana awal',100000],[tulis ? null : uraian]),
    perintah: `${tulis ? 'Tulis ' + uraian + ' di A3. ' : ''}Catat ${masuk ? 'penerimaan' : 'pengeluaran'} ${nominal} pada baris 3. Biarkan kolom lawan kosong.`,
    aksi: [...awal,isi(di,nominal)], ganti: { B2: 150000 },
    cek: [tetap('A1:C2'),{ c:'nilai',di:'A3',harap:uraian,longgar:true },{ c:'nilai',di,harap:nominal },{ c:'kosong',di:lain }],
    arah: 'Setelah transaksi ini, uang bertambah atau berkurang?', cara: 'Tulis nominal positif hanya pada kolom yang sesuai arah uang.',
    jawaban: `${tulis ? 'Isi A3 dengan ' + uraian + '. ' : ''}Ketik ${nominal} di ${di}. Kosongkan ${lain}.`,
    keliru: [salah([...awal,isi(lain,nominal)],'sel-salah',`${lain} berada di kolom arah uang yang berlawanan. Pindahkan nominal ke kolom uang satunya.`,lain)],
  };
}
function kas(dana: number, biaya: number) {
  return tabel(['Uraian','Masuk','Keluar'],['Dana awal',dana],['Makan',null,biaya],['Honor',50000],['Pulsa',null,10000],['Total'],['Saldo']);
}
function rekap(nama: string, dana: number, biaya: number, lengkap = false): Latihan {
  const masuk = dana + 50000, keluar = biaya + 10000;
  const a = isi('B6','=SUM(B2:B5)'), b = isi('C6','=SUM(C2:C5)');
  return {
    nama, data: kas(dana,biaya), perintah: 'Gunakan SUM untuk total masuk di B6 dan keluar di C6.' + (lengkap ? ' Hitung saldo di B7 dari kedua total dengan rumus.' : ''),
    aksi: [a,b,...(lengkap ? [isi('B7','=B6-C6')] : [])], ganti: { B2: dana + 25000, C5: 14000 },
    cek: [tetap('A1:C5'),tetap('A6:A7'),{ c:'nilai',di:'B6:C6',harap:[masuk,keluar] },{ c:'rumus',di:'B6:C6',fungsi:[['SUM']],rujuk:['B2:C5'] },
      { c:'mutasi',di:'B6:C6',ubah:{ B4:60000,C5:12000 },harap:[masuk+10000,keluar+2000] }],
    arah: 'Di baris mana transaksi berakhir?', cara: 'Jumlahkan tiap kolom sampai baris 5.' + (lengkap ? ' Kurangi total masuk dengan total keluar.' : ''),
    jawaban: 'B6 berisi `=SUM(B2:B5)` dan C6 berisi `=SUM(C2:C5)`.' + (lengkap ? ' Masukkan `=B6-C6` di B7.' : ''),
    keliru: [salah([a,isi('C6','=SUM(C2:C4)')],'rentang-kurang','Pengeluaran pulsa terlewat di C6. Perpanjang rentang sampai akhir data.','C6'),
      salah([isi('B6',masuk),isi('C6',keluar)],'nilai-tempel','Dua total tertulis sebagai angka tetap. Gunakan rumus untuk kedua kolom.','B6:C6')],
    ...(lengkap ? { prediksi: { di:'B7',ubah:{ C3:biaya + 5000 },tanya:'Jika biaya makan naik 5000, bagaimana saldo berubah?' } } : {}),
  };
}
function serahkan(nama: string, dana: number, biaya: number): Latihan {
  const l = rekap(nama,dana,biaya,true), saldo = dana + 40000 - biaya;
  l.cek.push({ c:'rumus',di:'B7',rujuk:['B6:C6'] }, { c:'nilai',di:'B7',harap:saldo },
    { c:'mutasi',di:'B7',ubah:{ C3:biaya + 15000 },harap:saldo - 15000 },
    { c:'mutasi',di:'B7',ubah:{ B4:65000 },harap:saldo + 15000 });
  return l;
}
function selisih(nama: string, dana: number, biaya: number, uji = false): Latihan {
  const saldo = dana + 40000 - biaya;
  const l = hitung({ nama, data: { ...kas(dana,biaya), B6:'=SUM(B2:B5)', C6:'=SUM(C2:C5)', ...(uji ? { B7:saldo } : {}) },
    di:'B7', perintah: uji ? 'Saldo di B7 berupa angka tetap. Ganti dengan rumus dari kedua total agar koreksi transaksi ikut dihitung.' : 'Hitung saldo di B7 dari total masuk di B6 dan total keluar di C6 dengan rumus.',
    rumus:'=B6-C6', harap:saldo, jaga:['A1:C6','A7'],rujuk:['B6:C6'], ubah:{ C3:biaya + 3000 },sesudah:saldo - 3000,varian:{ B2:dana + 7000 },
    arah:'Total mana yang menambah uang?', cara:'Dahulukan jumlah yang diterima. Kurangi semua yang dibelanjakan.',
    salah:'=B6+C6',umpan:'B7 bertambah ketika uang keluar. Ganti operasi agar pengeluaran mengurangi saldo.',
    cek:[{ c:'mutasi',di:'B7',ubah:{ B4:35000 },harap:saldo-15000 }] });
  return l;
}

const arah = 'Gunakan satu baris per transaksi. Nominal masuk dan keluar dicatat di kolom terpisah.';
const contoh = 'Saat menerima upah 80000, tulis Upah dan 80000 di kolom Masuk. Kolom Keluar kosong.';
const cek = 'Untuk menguji saldo, ubah satu transaksi lalu periksa arah selisihnya. Batalkan perubahan setelah pengujian.';
const excel = 'Periksa rumus di bilah rumus. Setelah menguji perubahan, gunakan Batalkan untuk memulihkan data.';
const pr = proyek(1, 'Buku kas pribadi', 'Bantu Sinta memeriksa kas. Setiap tahap membuka salinan buku yang sudah disiapkan. Tahap terakhir menggabungkan perhitungan dan pengujian.', [
  ['masukan','Pencatatan',catat('Uang saku','Uang saku',55000,true),arah,contoh,15],
  ['masukan','Klasifikasi',catat('Belanja','Buku',17500,false,false),arah,'Ongkos parkir 2000 dicatat sebagai 2000 di Keluar.',15],
  ['agregat','Rekap',rekap('Ringkasan April',230000,20000),'Jumlahkan setiap kolom dari awal sampai akhir transaksi.','Pada lima transaksi di D3:D7, hitung `=SUM(D3:D7)`.',30],
  ['aritmetika','Saldo otomatis',serahkan('Serahan April',230000,20000),cek,'Masuk 85000 dan keluar 30000 menyisakan 55000.',40],
]);
export default susun(7, 'Sinta ingin mencatat uang saku, honor, makan dan pulsa tanpa menghitung ulang saldo setiap kali nominal dikoreksi.', [
  topik('masukan','Menyusun satu baris untuk setiap transaksi.', 'Pemasukan baru belum masuk buku kas.',
    ['Transaksi','Satu kejadian uang masuk atau keluar.','Satu baris di bawah judul'], arah,contoh,
    [catat('Saku','Hadiah',20000,true),catat('Kantin','Nasi',12000,false),catat('Kerja','Upah',45000,true)],
    ['Dua transaksi berbeda dicatat di mana?', 'Dua baris','Agar masing-masing bisa diaudit.','Satu sel','Rinciannya tercampur.','Judul','Judul untuk nama bidang.'],
    ['Apa yang membantu melacak asal nominal?', 'Uraian','Menjelaskan transaksinya.','Lebar kolom','Hanya tampilan.','Garis tepi','Hanya pemisah.'],excel),
  topik('masukan','Memilih kolom sesuai arah uang.', 'Ongkos bus justru menambah kas.',
    ['Arus keluar','Uang yang dibayarkan.','Kolom Keluar'], 'Catat biaya sebagai angka positif di Keluar. Rumus saldo akan menguranginya satu kali.', 'Saat membayar listrik 95000, isi Keluar dengan 95000 dan kosongkan Masuk.',
    [catat('Transportasi','Bus',4500,false,false),catat('Tabungan','Bonus',23000,true,false),catat('Kesehatan','Obat',18000,false,false)],
    ['Tagihan sudah dibayar. Pilih kolom mana?', 'Keluar','Kas berkurang.','Masuk','Itu untuk penerimaan.','Keduanya','Efeknya saling menghapus.'],
    ['Uang diterima 5000. Bagaimana mencatatnya?', 'Masuk 5000','Kas bertambah.','Keluar 5000','Kas akan berkurang.','Masuk −5000','Tandanya terbalik.'],excel),
  topik('agregat','Menjumlahkan penerimaan dan pengeluaran terpisah.', 'Sinta ingin mengetahui dua total.',
    ['Rekap','Ringkasan nilai dari banyak baris.','Di bawah transaksi terakhir'], 'Gunakan SUM per kolom. Sertakan semua baris transaksi dan hentikan rentang sebelum baris total.', 'Untuk empat transaksi di D3:E6, pakai `=SUM(D3:D6)` dan `=SUM(E3:E6)`.',
    [rekap('Januari',85000,10000),rekap('Februari',90000,9000),rekap('Liburan',110000,25000)],
    ['Mengapa total masuk dan keluar dipisah?', 'Arah uang berbeda','Keduanya punya dampak berbeda terhadap saldo.','Agar lebih besar','Total sebenarnya mengikuti data.','Agar nol hilang','Nol tetap nilai sah.'],
    ['Masuk 40 dan 30, keluar 10. Total masuk?', '70','40 + 30.','60','Itu saldo.','80','Menambahkan keluar.'],excel),
  topik('aritmetika','Menghitung saldo dengan merujuk kedua total.', 'Sisa kas dibutuhkan untuk rencana belanja.',
    ['Saldo','Uang tersisa setelah mengurangi pengeluaran.','Di bawah dua total'], 'Jika dana awal sudah dicatat sebagai pemasukan, cukup kurangi total masuk dengan total keluar.', 'Dari total masuk 150000 dan keluar 64000 tersisa 86000.',
    [selisih('Maret',95000,6500),selisih('Mei',120000,8500),selisih('Piknik',200000,110000)],
    ['Total masuk 40, keluar 60. Saldo?', '−20','Pengeluaran lebih besar.','20','Urutan terbalik.','100','Itu penjumlahan.'],
    ['Dana awal sudah ada di total masuk. Apa langkah berikutnya?', 'Kurangi total keluar','Dana awal sudah dihitung.','Tambah dana awal lagi','Terhitung dua kali.','Kurangi dana awal','Saldo awal hilang.'],excel),
  topik('audit','Menguji respons saldo terhadap koreksi transaksi.', 'Saldo lama tetap tampil setelah biaya diperbaiki.',
    ['Uji perubahan','Membandingkan hasil sebelum dan sesudah satu koreksi.','Salinan buku yang diuji'],cek,'Jika saldo 45000 dan ongkos naik 2000, saldo baru harus 43000.',
    [selisih('Audit Juni',125000,17000,true),selisih('Audit Juli',130000,21000,true),selisih('Kas klub',160000,29000,true)],
    ['Bila honor naik 4000 dan biaya sama, saldo?', 'Naik 4000','Masuk bertambah.','Turun 4000','Ini perubahan pendapatan.','Tetap','Periksa rumus jika saldo tetap.'],
    ['Saldo tetap saat biaya naik. Apa yang diperiksa?', 'Rumus dan rentangnya','Bisa ada angka tetap atau baris terlewat.','Warna judul','Warna tidak memengaruhi hasil.','Nama lembar','Nama tidak membuktikan hubungan nilai.'],excel),
],serahkan('Penutupan kas',175000,22500),['Apa yang berubah jika satu pemasukan dibatalkan?', 'Bagaimana membuktikan bahwa saldo mengikuti perubahan?'],pr);
