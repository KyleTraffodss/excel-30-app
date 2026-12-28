# Desain antarmuka

- **Pusat layar adalah lembar kerja.** Kelas memakai seluruh layar. Desktop: panel petunjuk (lebarnya bisa digeser), lalu grid. HP: kalimat tugas, bilah rumus, grid, laci Petunjuk/Penjelasan di bawah.
- **Warna** ada di `src/ui/gaya/token.css`: putih hangat, zamrud untuk aksi dan pilihan, arang untuk teks. Kuning berarti perlu diperbaiki, merah berarti galat. Tema gelap punya nilai sendiri.
- **Huruf** memakai font sistem; angka tabular.
- **Umpan balik** selalu ikon + kalimat, tidak hanya warna. Sel bukti diberi garis putus-putus sampai lembar diubah.
- **HP**: target minimal 44 px. Saat keyboard terbuka (`data-ketik` di `<html>`), hanya tugas, bilah rumus, grid, dan tombol simbol yang tersisa. Tinggi mengikuti `visualViewport`.
- **Tahap**: jelas → demo → a → b → c → kuis → selesai. Alamat URL menyimpan tahap, jadi tombol Kembali browser bekerja.
- **Data kelas**: `tugas:<id>` di simpanan menyimpan buku, jejak aksi, petunjuk, dan percobaan. ID percobaan tetap sampai tugas diulang, sehingga klik ganda tidak menambah catatan.
- **Menambah halaman**: buat `src/ui/halaman/<Nama>.tsx`; rute yang berkasnya belum ada otomatis hilang dari navigasi.
