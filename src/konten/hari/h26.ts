import { susun } from './awal';
import { praktik, type Panduan } from './terapan';
import { visual } from './visual';

const daftar:Panduan[]=[
  ['Tren bulanan','Pilih garis untuk data dalam urutan waktu. Masukkan bulan sebagai kategori dan omzet sebagai seri.','Januari, Februari, Maret berada di sumbu mendatar.','Apa grafik untuk melihat tren bulanan?','Garis','Lingkaran','Satu kartu angka'],
  ['PivotChart','Pilih pivot sebagai sumber grafik agar kategori mengikuti ringkasan.','Grafik kolom membandingkan total per cabang.','Apa sumber PivotChart?','Pivot yang sudah dibuat','Satu sel kosong','Teks judul'],
  ['Slicer','Penyaring visual mengubah kelompok yang ditampilkan pivot. Periksa pilihan yang aktif sebelum menafsirkan total.','Memilih cabang Solo hanya menampilkan penjualan Solo.','Apa akibat memilih satu cabang?','Ringkasan dibatasi ke cabang tersebut','Transaksi lain dihapus','Semua label diubah'],
  ['Sumbu','Judul menjelaskan ukuran, label menjelaskan satuan. Mulai tinggi kolom dari nol agar perbandingan wajar.','Angka 12000 perlu keterangan apakah satuannya unit atau Rupiah.','Apa label cocok untuk pendapatan?','Omzet (Rp)','Angka','Tanpa satuan'],
  ['Reset','Hilangkan filter setelah memeriksa satu cabang agar laporan kembali mencakup semua transaksi.','Setelah melihat Solo, kosongkan saringan dan bandingkan dengan total semua cabang.','Langkah terakhir sebelum menampilkan semua data?','Kosongkan saringan','Hapus sumber','Buat judul baru'],
];
const p=(n:number)=>praktik('visual',daftar[n]!,i=>visual(n,i),'Pilih PivotTable lalu gunakan PivotChart atau Insert Slicer. Grafik garis dari rentang biasa tetap terpisah dari penyaring pivot.');
export default susun(26,'Siapkan grafik tren semua cabang dan perbandingan cabang untuk rapat. Slicer hanya mengatur pivot dan PivotChart yang terhubung.',[p(0),p(1),p(2),p(3),p(4)],visual(5,3),['Bagaimana menandai cabang yang sedang dipilih?', 'Mengapa skala kolom dimulai dari nol?']);
