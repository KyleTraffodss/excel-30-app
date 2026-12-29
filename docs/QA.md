# Laporan QA dan status gate rilis

Diperbarui 29 Desember 2026. Semua angka di bawah berasal dari perintah yang dijalankan pada pohon kerja commit terakhir.

## Perintah dan hasil

| Perintah | Hasil |
|---|---|
| `npx vitest run` | 14 berkas, **807/807 tes lulus** |
| `npx tsc --noEmit` | bersih, tanpa galat |
| `npx eslint .` | **0 galat**, 1 peringatan lama (direktif eslint tak terpakai di `src/inti/fungsi/dasar.ts`) |
| `npm run build` | berhasil, `dist/` + `server/dist/server.mjs`; service worker mem-precache **89 aset** |
| `node skrip/e2e.mjs` (Chromium) | **17/17 lulus** (±135 detik) |
| `node skrip/e2e.mjs` (Firefox) | **17/17 lulus** (±410 detik) |
| `node skrip/e2e.mjs` (WebKit) | **17/17 lulus** (±169 detik) |
| `npm run e2e:excel` | **lulus** dengan Microsoft Excel 16.0 sungguhan |
| `npm run beban` | **lulus**: 30 pengguna serentak, 120 permintaan sukses, pembatas 429 bekerja; run terakhir 2,21 dtk, p50 504 ms, p95 834 ms, maks 864 ms |
| `npm run rendam` | **lulus**: 4 pengguna × 60 dtk = 2.882 siklus / 9.606 permintaan, 0 galat 5xx, 0 permintaan gagal |

Catatan lingkungan: e2e memakai Playwright 1.62.1 dari `C:/Users/acera/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright` dengan `EXCEL30_PLAYWRIGHT`. Binary yang dipasang setelah `playwright install webkit firefox`:

- Chromium 151.0.7922.34 (revisi 1234)
- Firefox 153.0 (revisi 1538)
- WebKit 26.5 (revisi 2336, build Windows)

`EXCEL30_EXECUTABLE` masih didukung untuk binary lain. `node skrip/e2e.mjs` memakai Chromium secara bawaan; Firefox dan WebKit lewat `EXCEL30_BROWSER`.

## Bukti e2e browser (17 kasus yang sama di tiga mesin)

1. Alur tamu baru → salah → perbaikan → tutup browser → lanjut, pada 360×800, 390×844, 768×1024, 1366×768.
2. Seluruh tugas pelajaran 2–5 dan bukti mandiri hari 1 lulus lewat antarmuka.
3. `SUM` lembar bebas berubah 50.000 → 67.000 saat input berubah.
4. CSV → PivotTable → slicer (aktif dan kosong) → grafik → unduh XLSX → impor XLSX → batalkan.
5. Semua halaman terbuka tanpa galat konsol/halaman dan tanpa melebar horizontal pada 360, 768, dan 1366 px. Satu-satunya 404 adalah `/api/sehat` pada server statis e2e; aplikasi menampilkan mode mandiri.
6. Profil tersimpan setelah muat ulang; tema gelap, ukuran teks, unduh cadangan JSON, hapus semua data, lalu pulihkan dari cadangan.
7. Offline penuh: server statis khusus dihentikan setelah kunjungan pertama; pelajaran `h10-p1/a` yang belum pernah dibuka dan halaman Pustaka tetap termuat, termasuk setelah muat ulang. Service worker memakai cache-first untuk aset ber-hash dan batas waktu 1,5 detik sebelum fallback cache untuk navigasi, sehingga tidak menggantung di WebKit.
8. Satu tantangan pusat latihan (`t-001`) diselesaikan lewat lembar dan tercatat selesai.
9. Ujian mandiri: mulai, kumpulkan kosong, hasil `Belum lulus` tampil, dan tetap ada setelah muat ulang.
10. Ulasan berselang: tugas dengan 3 petunjuk masuk daftar hari ini; diselesaikan lewat lembar ulasan dengan 0 petunjuk; daftar hari ini kosong dan tugas pindah ke jadwal berikutnya.
11. Ujian mode server + peninjau: server dengan token, simpan salinan ke server, kumpul kosong → `Belum lulus`, lalu serahan lengkap hasil penilai rujukan → antrean peninjau → nilai manual 6 (rekomendasi) dan 5 (visual) dengan catatan → `Tinjauan tersimpan. Lulus dengan 100 poin.`; API mengonfirmasi `keputusan=lulus`, `total=100`.
12. Aksesibilitas otomatis: axe-core 4.14.1, aturan WCAG 2.0 A/AA + 2.1 A/AA, pada 16 rute utama × 2 viewport × tema terang/gelap = **64 pemindaian per browser, 0 pelanggaran**.
13. Papan ketik: `Tab` mencapai sel grid, panah berpindah sel, `F2` menyunting, `Enter` turun baris, `Ctrl+Z` membatalkan isi, lalu `ariaSnapshot` memuat grid dan label sel yang benar.
14. Sentuh HP: emulasi 390×844 `hasTouch`/`isMobile`; ketuk sel dan bilah rumus, isi `=1+2`, hasil `3` tampil di `A1`.
15. WebKit mengeluarkan peringatan konsol `interactive-widget` tidak dikenal; pesan khusus itu disaring di test. Atribut viewport tetap dipertahankan untuk keyboard Android Chromium.

## Bukti Microsoft Excel asli

Dijalankan lewat `skrip/e2e-excel.mjs` + `skrip/verifikasi-excel.ps1` + `skrip/verifikasi-excel-ujian.ps1` pada Excel 16.0 (COM):

- Lembar bebas: ekspor XLSX dari aplikasi, dibuka di Excel → `A3 = SUM(A1:A2) = 30`, `B1 = A1*2 = 20`, `B2 = IF(A1>=15,"besar","kecil") = kecil`. Setelah `A1` diubah menjadi 15 di Excel dan dihitung ulang → `A3 = 35`, `B1 = 30`, `B2 = besar`. Berkas disimpan Excel, diimpor kembali ke aplikasi → nilai 35 tampil dan rumus `=SUM(A1:A2)` serta rumus `B2` tetap utuh di bilah rumus.
- Buku ujian 8 lembar: template ujian diekspor dari aplikasi, dibuka di Excel tanpa galat, seluruh 8 lembar terbaca (`Petunjuk, transaksi, produk, Bersih, Pengecualian, Analisis, Dashboard, Jawaban`), rumus lintas lembar `=SUM(transaksi!E2:E200)` ditambahkan di `Jawaban!B11` dan menghasilkan angka; berkas disimpan Excel lalu diimpor kembali ke editor ujian dan nilainya tampil di `Jawaban!B11`.

## Bukti beban dan rendam server

`node skrip/uji-beban.mjs` terhadap `server/dist/server.mjs` + data sementara:

- 30 pengguna serentak × 4 permintaan (`mulai`, `simpan`, `kumpul` kosong, `ambil`) = **120 permintaan sukses**.
- Run terakhir: 2,21 detik; p50 **504 ms**, p95 **834 ms**, maks **864 ms**. Run lebih awal pada mesin yang sama: 0,95 detik, p50 244 ms; variasi berasal dari flush disk Windows.
- 30 berkas arsip percobaan tersimpan benar.
- Permintaan ke-121 ditolak **429** oleh pembatas laju bawaan.

`node skrip/uji-rendam.mjs` (4 pengguna serentak terus-menerus selama 60 detik, batas laju dinaikkan lewat `EXCEL30_BATAS_MENIT=1000000` khusus uji):

- **2.882 siklus** / **9.606 permintaan**; status `201=2882`, `200=6724`; 0 galat 5xx atau permintaan gagal.
- Latensi: p50 **29 ms**, p95 **43 ms**, p99 **50 ms**, maks **116 ms**.
- Memori proses server: **54 MiB → 104 MiB**; 2.882 berkas arsip dibuat. Pertumbuhan ini belum diuji apakah mendatar pada jam-jaman.

## Status gate

| Gate | Status | Bukti / celah |
|---|---|---|
| Materi 30 hari siap belajar | LULUS | `tests/unit/konten.test.ts`; 807 tes lulus |
| Alur tamu di HP/desktop dan lanjut setelah ditutup | LULUS (Chromium + Firefox + WebKit) | 4 ukuran layar; HP fisik belum diuji |
| Rumus tetap benar saat input berubah | LULUS | e2e SUM, unit mutasi, dan Excel asli `A1 10→15` |
| Bank latihan 100 tantangan + 10 simulasi | LULUS | `tests/unit/bank.test.ts`, e2e tantangan |
| Tutor lokal (petunjuk + diagnosis) | LULUS | `tests/unit/penilai.test.ts`; baris tutor tampil |
| Ulasan adaptif | LULUS | `tests/unit/ulasan.test.ts` + e2e ulasan |
| Ujian akhir: rubrik, penilai, server, halaman | LULUS | `tests/unit/ujian.test.ts`, `server.test.ts`, e2e mandiri + resmi + peninjau |
| Dashboard, buku kesalahan, pencapaian | LULUS | `tests/unit/analitik.test.ts`, e2e halaman |
| Ekspor XLSX/CSV dan cadangan JSON | LULUS | e2e analisis/pengaturan + Excel 16.0 asli |
| Mode offline | LULUS | 89 aset di-precache; server dimatikan; pelajaran belum pernah dibuka + reload lulus di 3 browser |
| Kunci ujian tidak ada di build | LULUS | grep `dist/`; `server.test.ts` |
| Keamanan berkas statis server | LULUS | `tests/unit/server.test.ts` (CSP, traversal, symlink, metode) |
| Aksesibilitas otomatis WCAG A/AA | LULUS | axe 64 pemindaian × 3 browser, 0 pelanggaran; papan ketik + pohon aksesibilitas + sentuhan lulus |
| Aksesibilitas manual (pembaca layar NVDA/VoiceOver) | BELUM DIUJI | Tidak ada NVDA/VoiceOver di lingkungan ini |
| Lintas peramban | LULUS (Chromium, Firefox, WebKit Windows) | 17/17 di ketiganya; Safari macOS/iOS asli belum |
| Excel asli | LULUS (lingkup dasar) | Excel 16.0: rumus, format, lintas lembar, 8 lembar ujian; PivotTable/grafik/slicer native XLSX tidak diekspor |
| Ketahanan server | LULUS (beban 30 + rendam 60 dtk) | 9.606 permintaan tanpa galat; belum uji rendam berjam-jam |
| HP fisik dengan keyboard sentuh asli | BELUM DIUJI | Emulasi sentuh 390×844 lulus di 3 browser |
| ZIP rilis final | ADA | `rilis/excel-30-app-final.zip` (di-ignore, tidak di-commit) |
| Lisensi | ADA | `LICENSE`: hak cipta pribadi pemilik; tidak ada lisensi publik |

## Keterbatasan yang diketahui

- Kunci ujian varian A–E ada di repo publik. Ujian resmi membutuhkan varian dan kunci baru di luar repo.
- Ujian mode server menyimpan percobaan berdasarkan UUID acak tanpa akun; belum ada autentikasi peserta; pembatas laju per alamat IP.
- PivotTable, grafik, slicer, dan format bersyarat hanya ada di simulator; XLSX mengekspornya sebagai nilai/sel biasa (diberi tahu di dialog ekspor).
- Mode offline memerlukan kunjungan online pertama untuk memasang service worker dan precache; pembaruan aplikasi tetap butuh internet.
- Safari macOS/iOS asli, HP fisik dengan keyboard asli, dan pembaca layar manual belum diuji.
- Uji rendam hanya 60 detik; belum ada pengamatan memori berjam-jam.
- Belum ada lisensi publik; proyek untuk pemakaian pribadi pemilik.
