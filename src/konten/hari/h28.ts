import { susun } from './awal';
import { indikator, dasbor, memo } from './dasbor';
import { visual } from './visual';
import { praktik, type Panduan } from './terapan';
import { proyek } from './proyek';

const pola:Panduan[]=[
  ['Pembaca','Tentukan orang yang mengambil keputusan dan apa yang perlu ia ketahui sebelum membuat tampilan.','Kepala gudang membutuhkan SKU dengan stok kritis untuk menentukan pemesanan.','Apa langkah awal merancang laporan?','Tentukan kebutuhan pembaca','Pilih warna','Penuhi halaman dengan grafik'],
  ['KPI','Tuliskan definisi, satuan dan periode setiap ukuran. Margin total dihitung dari laba total dibagi omzet total.','Laba 25 dari omzet 100 memberi margin 25%.','Apa penyebut margin?','Omzet','Jumlah cabang','Laba'],
  ['Tata visual','Letakkan tren waktu dan perbandingan cabang dalam grafik terpisah. Beri masing-masing judul yang menjelaskan satuan.','Gunakan garis untuk tren bulanan dan kolom untuk tiap cabang.','Apa yang dibandingkan grafik cabang?','Omzet per cabang','Urutan transaksi','Lebar kolom'],
  ['Filter laporan','Hubungkan penyaring ke pivot yang relevan. Pastikan pembaca tahu grafik mana yang tidak berubah.','Memilih Bogor mengubah PivotChart. Grafik biasa dari rentang data tetap mencakup semua cabang.','Apakah semua grafik otomatis terhubung?','Hanya pivot yang ditautkan dan grafiknya','Semua grafik','Tidak satu pun'],
  ['Rekomendasi','Pisahkan pengamatan dari dugaan. Cantumkan nilai yang mendukung saran dan satu langkah untuk memeriksanya.','Jika unit turun dari 20 ke 16, periksa persediaan sebelum menyimpulkan permintaan melemah.','Apa yang membuat saran dapat diuji?','Bukti angka dan langkah berikut','Dugaan tanpa data','Judul saja'],
];
function buat(n:number,i:number){
  if(n===0)return memo(i,'Pembaca','sebutkan pembaca dan keputusan yang dibantu','Pemilik gerai akan menentukan cabang yang perlu peninjauan biaya.');
  if(n===1)return indikator(i);
  if(n===4)return memo(i,'Temuan','tulis satu rekomendasi berdasarkan angka pada lembar','Periksa biaya Maret karena labanya 2000, lebih kecil dari April.');
  return visual(n===2?6:7,i);
}
const p=(n:number)=>praktik(n===0||n===4?'komunikasi':'visual',pola[n]!,i=>buat(n,i),'Di Excel gabungkan KPI, grafik dan penyaring pada satu lembar. Periksa koneksi penyaring dan pratinjau cetak.');
const pr=proyek(4,'Dashboard pemilik gerai','Susun laporan Jan–Apr. Sertakan dua grafik berjudul, total omzet dan laba, peringkat dua cabang serta dua rekomendasi dengan bukti angka. Uji filter Bogor dan reset kembali.',[
  ['komunikasi','Audiens',buat(0,3),pola[0]![1],pola[0]![2],10],
  ['model-laporan','Ukuran',indikator(3),pola[1]![1],pola[1]![2],15],
  ['visual','Perbandingan',visual(6,3),pola[2]![1],pola[2]![2],25],
  ['visual','Laporan dan rekomendasi',dasbor(1),pola[4]![1],pola[4]![2],50],
]);
pr.rubrik[0]!.manual=true;pr.rubrik[3]!.manual=true;
export default susun(28,'Pemilik membutuhkan laporan satu halaman. Gunakan garis berjudul untuk A1:B5 dan PivotChart kolom berjudul. Urutkan F2:G3 menurut omzet menurun di A10. Tulis dua saran dengan bukti angka, minimal 12 karakter per saran. Kualitas narasi dinilai manusia.',[p(0),p(1),p(2),p(3),p(4)],dasbor(0),['Grafik mana yang mengikuti pilihan cabang?', 'Apa bukti pendukung setiap rekomendasi?'],pr);
