import { isi, salah, susun, tetap, type Latihan } from './awal';
import { indikator, memo } from './dasbor';
import { praktik, type Panduan } from './terapan';
import { hitung } from './rumus';
import { visual } from './visual';

const tema:Panduan[]=[
  ['Baca brief','Bedakan pertanyaan bisnis, keluaran wajib dan batas waktu. Ulangi permintaan dalam satu kalimat.','Jika pemilik menanyakan tren, laporkan perubahan antarperiode beserta nilainya.','Apa yang perlu ditentukan sebelum menghitung?','Keputusan dan periode','Nama warna','Lebar baris'],
  ['Prioritas kerja','Mulai dari pemeriksaan sumber, lalu buat perhitungan pokok. Sisakan waktu untuk audit sebelum menyerahkan.','Periksa duplikat transaksi sebelum menghitung pendapatan.','Apa yang mendahului desain grafik?','Verifikasi data dan hitungan','Cetak banyak halaman','Hapus data asal'],
  ['Kerja mandiri','Baca judul, tentukan ukuran, lalu buat rumus sendiri. Pada percobaan pertama, kerjakan tanpa membuka petunjuk.','Untuk ukuran pertumbuhan, periksa nilai awal sebelum membagi perubahan.','Bagaimana menguji pemahaman tanpa petunjuk?','Susun rumus dari tujuan','Salin nilai akhir','Pakai jawaban percobaan lama'],
  ['Audit buku','Ulangi satu perhitungan melalui jalur berbeda, lalu bandingkan. Periksa apakah selisih nol masuk akal.','Jika total sama dengan seluruh bagian, selisihnya nol.','Apa arti selisih bukan nol?','Ada bagian yang perlu ditelusuri','Angka pasti benar','Lebar kolom salah'],
  ['Serah terima','Sebutkan rentang waktu, sumber, pemeriksaan yang dilakukan dan keterbatasan laporan.','Contoh catatan, penjualan minggu ini cocok dengan catatan kas, tetapi retur belum masuk.','Apa yang perlu diketahui penerima?','Batas data dan pemeriksaan','Hanya warna tema','Hanya nilai tertinggi'],
];
function buat(n:number,i:number):Latihan{
  if(n===0)return memo(i,'Brief','rumuskan tujuan perbandingan omzet dan periode laporan','Bandingkan omzet Jan sampai Apr untuk menentukan bulan yang perlu dievaluasi.');
  if(n===1)return memo(i,'Prioritas','urutkan pemeriksaan data, perhitungan dan penyerahan','Periksa transaksi, hitung omzet, cocokkan total lalu serahkan laporan.');
  if(n===2)return {...indikator(i),nama:'Tes mandiri '+['Omzet','Laba','Margin'][i]};
  if(n===4)return memo(i,'Catatan audit','jelaskan pemeriksaan angka dan satu batas interpretasi','Cek jumlah empat bulan dengan total sumber. Data belum mencakup bulan Mei.');
  const data=visual(0,i).data;data.F1='Laporan';data.F2=67000+i*1000;
  return hitung({nama:'Audit '+['Kios','Ritel','Gerai'][i],data,di:'G2',perintah:'Dengan rumus di G2, hitung selisih total sumber kolom B dikurangi laporan F2.',rumus:'=SUM(B2:B5)-F2',
    harap:0,ubah:{F2:65000},sesudah:2000+i*1000,varian:{B2:19000},jaga:['A1:F5'],rujuk:['B2:B5','F2'],
    arah:'Mana angka sumber dan angka yang akan diuji?',cara:'Jumlahkan omzet empat bulan lalu kurangi nilai laporan.',salah:'=F2-SUM(B2:B5)',umpan:'Selisih berubah ke arah terbalik saat angka laporan direvisi. Mulai dari total sumber.'});
}
const p=(n:number)=>praktik('komunikasi',tema[n]!,i=>buat(n,i),'Di Excel simpan salinan kerja. Periksa rumus, nama lembar dan hasil dengan membuka kembali salinan sebelum diserahkan.');
const bukti:Latihan={
  nama:'Catatan tes kerja',data:{...visual(0,3).data,F1:'Omzet',G1:'Laba',A7:'Metode',B8:'=IF(LEN(TRIM(A8))>=12,1,0)'},
  perintah:'Hitung total omzet di F2 dan laba di G2 dengan rumus. Jelaskan satu cara mengaudit hasil di A8, minimal 12 karakter.',
  aksi:[isi('F2','=SUM(B2:B5)'),isi('G2','=SUM(D2:D5)'),isi('A8','Bandingkan total empat bulan dengan penjumlahan terpisah per cabang.')],
  ganti:{B2:19000,D2:7000},cek:[tetap('A1:D5'),tetap('B8'),{c:'nilai',di:'F2:G2',harap:[70000,16000]},{c:'rumus',di:'F2:G2'},{c:'mutasi',di:'F2:G2',ubah:{B2:9000,D2:2000},harap:[66000,15000]},
    {c:'nilai',di:'B8',harap:1},{c:'manual',rubrik:'Tinjau metode audit A8 dan hasil simulasi acak di Pusat latihan secara terpisah.'}],
  arah:'Kolom mana yang menyimpan omzet dan laba?',cara:'Gunakan dua rumus terpisah. Jelaskan bagaimana menemukan baris yang tertinggal.',
  jawaban:'F2 berisi `=SUM(B2:B5)`, G2 berisi `=SUM(D2:D5)`. Contoh A8, cocokkan total bulanan dengan jumlah kedua cabang.',
  keliru:[salah(isi('F2',70000),'nilai-tempel','Omzet tetap ketika data berubah. Pakai referensi sumber.','F2'),salah(isi('G2','=SUM(B2:B5)'),'referensi-salah','Kolom B berisi omzet. Untuk laba baca judul kolom D.','G2')],
};
export default susun(29,'Persiapkan tes kerja dengan empat bulan transaksi. Setelah latihan kelas, kerjakan satu simulasi acak di Pusat latihan tanpa petunjuk. Hasil simulasi dicatat terpisah.',[p(0),p(1),p(2),p(3),p(4)],bukti,['Langkah mana yang memakan waktu paling lama?', 'Apa bukti bahwa data lengkap?']);
