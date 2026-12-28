import { isi, kode, salah, susun, tabel, tetap, type Latihan, type Materi } from './awal';
import { hitung } from './rumus';

const arti = { SUM: 'total', AVERAGE: 'rata-rata', MIN: 'nilai terkecil', MAX: 'nilai terbesar', COUNT: 'banyaknya angka' };
type Fungsi = keyof typeof arti;
type Data = (string|number|null)[];
function ringkas(f: Fungsi, nama: string, label: string, angka: Data, revisi: number): Latihan {
  function hitungSendiri(xs: Data): number {
    const a = xs.filter((x): x is number => typeof x === 'number');
    const total = a.reduce((n,x) => n + x, 0);
    return { SUM: total, AVERAGE: total / a.length, MIN: Math.min(...a), MAX: Math.max(...a), COUNT: a.length }[f];
  }
  const rentang = 'B2:B' + (angka.length + 1), di = 'B' + (angka.length + 2);
  const lain = f === 'SUM' ? 'COUNT' : 'SUM';
  return hitung({
    nama, data: tabel(['Hari',label], ...angka.map((n,i) => [['Senin','Selasa','Rabu','Kamis','Jumat'][i]!,n]), [arti[f]]),
    di, perintah: `Gunakan ${f} di ${di} untuk menghitung ${arti[f]} pada data ${label}. Sertakan semua hari.`,
    rumus: `=${f}(${rentang})`, fungsi: [f], rujuk: [rentang], harap: hitungSendiri(angka),
    ubah: { B2: revisi }, sesudah: hitungSendiri([revisi, ...angka.slice(1)]), varian: { B3: 12000 },
    jaga: ['A1:B' + (angka.length + 1), 'A' + (angka.length + 2)],
    arah: 'Di mana angka hari pertama dan terakhir?', cara: `Tulis tanda sama dengan dan ${f}, lalu apit rentang kolom B dengan kurung. Hindari sel hasil.`,
    salah: `=${lain}(${rentang})`, umpan: `${di} memberi ${arti[lain]}. Pertanyaan meminta ${arti[f]}. Periksa nama fungsi.`,
  });
}
function materi(f: Fungsi, tanya: string, prinsip: string, contoh: string, kasus: string, kuis: Materi['kuis']): Materi {
  const cara = f === 'COUNT';
  const ganti = f === 'MIN' ? -100 : 99000;
  return {
    kompetensi: 'agregat', tujuan: `Menghitung ${arti[f]} dari satu rentang.`, masalah: tanya,
    istilah: [f, 'Fungsi untuk mencari ' + arti[f] + '.', 'Sesudah tanda sama dengan pada bilah rumus'],
    prinsip, contoh, kuis,
    latihan: [
      ringkas(f, 'Kas ' + f, 'Pemasukan', cara ? ['Tunda',12000,0,null,3000] : [10000,12000,8000,17000,3000], f === 'SUM' ? 27000 : ganti),
      ringkas(f, 'Cabang ' + f, 'Setoran', [null,21000,11000,5000], ganti),
      ringkas(f, kasus, kasus, ['Libur',14,5,0,6], ganti),
    ],
    excel: 'Di Excel ketik ' + kode('='+f+'(D2:D5)') + ' di luar D2:D5 dan sesuaikan alamat dengan kolommu.',
  };
}
const bukti: Latihan = {
  nama: 'Pekan penutupan', data: tabel(['Hari','Masuk'],['Senin',11000],['Selasa',17000],['Rabu',10000],['Kamis',7000],['Jumat',5000],['Total'],['Banyak angka']),
  perintah: 'Jumlahkan lima pemasukan di B7 dengan SUM lalu hitung banyaknya angka di B8 dengan COUNT. Jangan sertakan total.',
  aksi: [isi('B7','=SUM(B2:B6)'),isi('B8','=COUNT(B2:B6)')], ganti: { B3: 22000, B5: 0 },
  cek: [tetap('A1:B6'), tetap('A7:A8'), { c:'nilai',di:'B7:B8',harap:[50000,5] },
    { c:'rumus',di:'B7',fungsi:[['SUM']],rujuk:['B2:B6'] },{ c:'rumus',di:'B8',fungsi:[['COUNT']],rujuk:['B2:B6'] },
    { c:'mutasi',di:'B7:B8',ubah:{ B6:22000 },harap:[67000,5] },{ c:'mutasi',di:'B7:B8',ubah:{ B3:null },harap:[33000,4] }],
  arah: 'Berapa banyak baris yang benar-benar berisi transaksi?', cara: 'Gunakan rentang yang sama untuk kedua rumus dan akhiri di Jumat.',
  jawaban: 'Isi B7 dengan `=SUM(B2:B6)` lalu B8 dengan `=COUNT(B2:B6)`.',
  keliru: [salah([isi('B7','=SUM(B2:B6)'),isi('B8','=COUNT(B2:B7)')],'total-ikut','Hitungan B8 memasukkan hasil B7 sebagai setoran baru. Akhiri rentang di Jumat.','B8'),
    salah(isi('B7',50000),'nilai-tempel','Total di B7 tidak akan mengikuti koreksi. Gunakan fungsi yang menjumlahkan rentang.','B7')],
};
export default susun(6, 'Toko sedang tutup buku. Ada hari tanpa penjualan dan ada laporan yang belum masuk. Pisahkan nilai setoran dari jumlah laporan yang diterima.', [
  materi('SUM','Berapa pemasukan selama satu pekan?', 'SUM menjumlahkan angka dalam rentang. Sertakan semua transaksi dan letakkan hasil di luar rentang tersebut.', 'Jika D2:D4 berisi 4, 8, 6, maka `=SUM(D2:D4)` menghasilkan 18.', 'Porsi terjual', [
    ['SUM atas 9, 2, 4 menghasilkan apa?', '15','Jumlah ketiganya.','3','Itu banyak angka.','9','Itu yang terbesar.'],
    ['Total di C6 untuk transaksi C2:C5 memakai apa?', '`=SUM(C2:C5)`','Seluruh data tanpa hasil.','`=SUM(C2:C6)`','Mengacu ke total sendiri.','`=SUM(C3:C5)`','Melewatkan transaksi pertama.']]),
  materi('AVERAGE','Berapa rata-rata setoran yang sudah dilaporkan?', 'AVERAGE membagi jumlah dengan banyak angka. Nol ikut dihitung. Sel kosong dan teks dalam rentang dilewati.', 'Jika D2:D4 berisi 6, kosong, 10, `=AVERAGE(D2:D4)` menghasilkan 8.', 'Waktu tunggu', [
    ['Rata-rata 6, 0, 12?', '6','18 dibagi tiga.','9','Nol ikut dalam pembagi.','18','Itu jumlah.'],
    ['Rata-rata 4, kosong, 8?', '6','Dua angka, jumlah dua belas.','4','Kosong tidak sama dengan nol.','12','Belum dibagi.']]),
  materi('MIN','Berapa nilai terendah yang tercatat?', 'MIN mencari angka terkecil. Nilai negatif lebih kecil daripada nol. Sel kosong dalam rentang dilewati.', 'Jika D2:D4 berisi 12, 3, 8, `=MIN(D2:D4)` menghasilkan 3.', 'Suhu gudang', [
    ['MIN atas 3, −2, 0?', '−2','Negatif di bawah nol.','0','Masih ada nilai lebih kecil.','3','Itu terbesar.'],
    ['MIN atas 7, kosong, 5?', '5','Kosong dilewati.','0','Tidak ada angka nol.','7','Itu terbesar.']]),
  materi('MAX','Berapa setoran tertinggi?', 'MAX membandingkan besar angka. Posisi baris tidak menentukan pemenangnya.', 'Jika D2:D4 berisi 14, 25, 7, `=MAX(D2:D4)` menghasilkan 25.', 'Antrean', [
    ['MAX atas 11, 42, 31?', '42','Nilai terbesar.','31','Baris terakhir belum tentu terbesar.','11','Itu terkecil.'],
    ['MAX atas −5 dan −2?', '−2','Lebih dekat ke nol.','−5','Lebih kecil.','0','Nol tidak ada dalam data.']]),
  materi('COUNT','Berapa hari yang laporannya berupa angka?', 'COUNT menghitung sel berisi angka dalam rentang. Nol ikut dihitung, sedangkan teks dan sel kosong dilewati.', 'Jika D2:D5 memuat 8, 0, Libur, kosong, `=COUNT(D2:D5)` menghasilkan 2.', 'Kunjungan', [
    ['COUNT atas 0, 2, teks, kosong?', '2','Nol dan dua adalah angka.','1','Nol juga angka.','3','Teks dilewati.'],
    ['Bila setoran berubah dari 3 menjadi 8, apa yang terjadi pada COUNT?', 'Tetap','Jumlah angka sama.','Naik 5','Yang naik lima adalah total.','Turun satu','Tidak ada angka dihapus.']]),
], bukti, ['Mengapa dua toko dengan total sama dapat memiliki rata-rata berbeda?', 'Bagaimana mendeteksi satu laporan yang belum masuk?']);
