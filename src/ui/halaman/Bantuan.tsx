import { Judul, TombolTaut } from '../komponen/dasar';
import '../gaya/halaman.css';

const TANYA: [string, string][] = [
  ['Saya belum pernah membuka Excel. Bisa mulai dari mana?', 'Tekan Mulai dari nol di beranda. Hari 1 mengajak mengisi satu harga, lalu membatalkannya. Semua dikerjakan di lembar latihan di dalam halaman ini.'],
  ['Apakah data saya dikirim ke internet?', 'Tidak. Profil, catatan latihan, dan lembar kerja disimpan di browser perangkat ini. Ujian mode server hanya mengirim data bila kamu memilih server itu.'],
  ['Bagaimana cara melanjutkan setelah menutup halaman?', 'Buka lagi alamat yang sama. Beranda menampilkan tombol Lanjutkan ke langkah terakhir. Pekerjaan juga tersimpan saat tab disembunyikan.'],
  ['Apa beda latihan di sini dengan Microsoft Excel?', 'Lembar di sini adalah simulasi. Rumus, format, pivot, grafik, dan impor/ekspor XLSX dasar didukung. Beberapa perilaku Excel asli belum diuji di sini dan ditandai di pelajaran.'],
  ['Bagaimana cara mengulang materi yang sudah lupa?', 'Buka Ulasan. Tugas yang pernah dikerjakan muncul sesuai jadwal berselang. Buku kesalahan mencatat kesalahan yang sering muncul.'],
  ['Apakah ujian akhir bersifat resmi?', 'Bukan sertifikasi. Ujian mengikuti rubrik 100 poin untuk latihan. Kunci varian A–E tersedia di repo publik, jadi ujian resmi membutuhkan soal baru.'],
  ['Bisakah dipakai tanpa internet?', 'Halaman yang pernah dibuka disimpan browser sehingga masih bisa dimuat saat offline. Materi hari lain perlu pernah dibuka atau tersambung internet.'],
  ['Tombol dan pintasan apa yang tersedia?', 'Lembar kerja mendukung Enter, Tab, panah, Ctrl+C/V/Z/Y, F2 untuk menyunting, Delete, dan Ctrl+panah untuk melompat ke tepi data. Di HP, ketuk bilah rumus untuk menyunting sel.'],
  ['Pembaca layar dan gerak ringan?', 'Sel punya peran grid dengan alamat dan nilai. Fokus terlihat, tombol minimal 44 px di HP, dan pengaturan Kurangi animasi tersedia di Pengaturan.'],
];

export default function Bantuan() {
  return <div className="halaman">
    <Judul keterangan="Panduan singkat memakai Excel 30 Hari.">Bantuan</Judul>
    <section className="tumpuk">
      {TANYA.map(([q, a]) => <details key={q} className="laci"><summary>{q}</summary><p>{a}</p></details>)}
    </section>
    <section className="tumpuk rapat">
      <h2>Langkah pertama</h2>
      <ol className="petunjuk">
        <li>Mulai dari hari 1. Isi satu sel angka, lalu perbaiki bila ada pesan.</li>
        <li>Kerjakan tiga latihan dan dua kuis di tiap pelajaran sampai selesai.</li>
        <li>Selesaikan bukti mandiri di akhir hari, lalu lanjut ke hari berikutnya.</li>
      </ol>
      <div className="deret"><TombolTaut ke="/kelas/h01-p1" rupa="utama">Mulai hari 1</TombolTaut><TombolTaut ke="/coba">Buka lembar bebas</TombolTaut><TombolTaut ke="/pengaturan">Pengaturan dan cadangan</TombolTaut></div>
    </section>
    <section className="tumpuk rapat">
      <h2>Tentang</h2>
      <p>Excel 30 Hari adalah proyek belajar independen berbahasa Indonesia. Tidak berafiliasi dengan Microsoft dan tidak memberi sertifikasi resmi.</p>
      <p className="kecil redup">Sumber terbuka di github.com/KyleTraffodss/excel-30-app.</p>
    </section>
  </div>;
}
