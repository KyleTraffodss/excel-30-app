import { useMemo, useState } from 'react';
import '@/inti/mesin';
import { FUNGSI } from '@/inti/fungsi/daftar';
import { Judul, TombolTaut } from '../komponen/dasar';
import '../gaya/halaman.css';

const ARTI: Record<string, string> = {
  SUM: 'Menjumlahkan angka pada satu atau lebih rentang.', SUMIF: 'Menjumlahkan nilai yang memenuhi satu syarat.', SUMIFS: 'Menjumlahkan nilai yang memenuhi banyak syarat.',
  AVERAGE: 'Rata-rata angka.', AVERAGEIF: 'Rata-rata nilai yang memenuhi syarat.', COUNT: 'Menghitung banyak sel berisi angka.', COUNTA: 'Menghitung sel tidak kosong.',
  COUNTIF: 'Menghitung sel yang memenuhi syarat.', COUNTIFS: 'Menghitung sel yang memenuhi banyak syarat.', MIN: 'Nilai terkecil.', MAX: 'Nilai terbesar.',
  IF: 'Memilih satu dari dua hasil berdasarkan syarat.', IFS: 'Memilih hasil dari beberapa syarat berurutan.', AND: 'Benar bila semua syarat benar.', OR: 'Benar bila salah satu syarat benar.', NOT: 'Membalik benar dan salah.',
  VLOOKUP: 'Mencari nilai di kolom pertama tabel lalu mengambil kolom lain.', XLOOKUP: 'Mencari nilai dan mengembalikan hasil dari rentang lain, dengan cadangan bila tidak ada.', INDEX: 'Mengambil nilai pada posisi baris dan kolom tertentu.', MATCH: 'Mencari posisi suatu nilai dalam rentang.', HLOOKUP: 'Seperti VLOOKUP, tetapi tabel disusun mendatar.',
  LEFT: 'Mengambil beberapa karakter dari kiri.', RIGHT: 'Mengambil beberapa karakter dari kanan.', MID: 'Mengambil bagian teks di tengah.', LEN: 'Menghitung panjang teks.', TRIM: 'Merapikan spasi berlebih.', UPPER: 'Mengubah teks menjadi huruf besar.', LOWER: 'Mengubah teks menjadi huruf kecil.', CONCAT: 'Menggabungkan teks.', TEXTJOIN: 'Menggabungkan teks dengan pemisah.', SUBSTITUTE: 'Mengganti bagian teks.', FIND: 'Mencari posisi teks, membedakan huruf besar-kecil.', VALUE: 'Mengubah teks angka menjadi angka.', TEXT: 'Mengubah angka menjadi teks berformat.',
  TODAY: 'Tanggal hari ini.', NOW: 'Waktu saat ini.', DATE: 'Membuat tanggal dari tahun, bulan, dan hari.', YEAR: 'Mengambil tahun.', MONTH: 'Mengambil bulan.', DAY: 'Mengambil tanggal.', WEEKDAY: 'Menghitung hari dalam pekan.', NETWORKDAYS: 'Menghitung hari kerja antara dua tanggal.', EOMONTH: 'Tanggal akhir bulan.', EDATE: 'Tanggal beberapa bulan kemudian.', DATEDIF: 'Selisih antara dua tanggal.',
  ROUND: 'Membulatkan angka ke jumlah digit tertentu.', ROUNDUP: 'Membulatkan ke atas.', ROUNDDOWN: 'Membulatkan ke bawah.', ABS: 'Nilai mutlak.', INT: 'Membuang pecahan.', MOD: 'Sisa pembagian.', SUMPRODUCT: 'Mengalikan pasangan nilai lalu menjumlahkan hasilnya.', PRODUCT: 'Mengalikan semua angka.', POWER: 'Pangkat.', SQRT: 'Akar kuadrat.',
  IFERROR: 'Memberi hasil cadangan bila rumus menghasilkan galat.', ISERROR: 'Memeriksa apakah nilai berupa galat.', ISBLANK: 'Memeriksa sel kosong.', ISTEXT: 'Memeriksa apakah nilai teks.', ISNUMBER: 'Memeriksa apakah nilai angka.', NA: 'Menghasilkan galat #N/A.',
  UNIQUE: 'Mengambil daftar nilai unik.', SORT: 'Mengurutkan data.', SORTBY: 'Mengurutkan berdasarkan kolom lain.', FILTER: 'Menyaring data sesuai syarat.', SEQUENCE: 'Membuat deret angka.', LET: 'Memberi nama sementara pada hasil antarhitung.', LAMBDA: 'Membuat fungsi sendiri.',
  ROW: 'Nomor baris.', COLUMN: 'Nomor kolom.', ROWS: 'Banyak baris dalam rentang.', COLUMNS: 'Banyak kolom dalam rentang.', OFFSET: 'Rentang bergeser dari titik awal.', INDIRECT: 'Mengubah teks alamat menjadi referensi.',
};

export default function Pustaka() {
  const [cari, setCari] = useState('');
  const semua = useMemo(() => [...FUNGSI.keys()].sort(), []);
  const tampil = cari.trim() ? semua.filter((n) => n.includes(cari.trim().toUpperCase()) || (ARTI[n] ?? '').toLowerCase().includes(cari.trim().toLowerCase())) : semua;
  return <div className="halaman">
    <Judul keterangan={`${semua.length} fungsi didukung mesin lembar kerja. Klik lembar bebas untuk mencoba rumus.`}>Pustaka fungsi</Judul>
    <label className="medan">Cari fungsi<input type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Misalnya SUM, XLOOKUP, atau rata-rata" /></label>
    <div><TombolTaut ke="/coba" ikon="lembar" rupa="utama">Coba di lembar bebas</TombolTaut></div>
    <ol className="pustaka" aria-label="Daftar fungsi">
      {tampil.map((n) => <li key={n}><code>{n}</code><span>{ARTI[n] ?? 'Didukung lembar kerja.'}</span></li>)}
    </ol>
    {!tampil.length && <p>Tidak ada fungsi yang cocok dengan pencarianmu.</p>}
  </div>;
}
