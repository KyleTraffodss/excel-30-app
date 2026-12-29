# Laporan QA dan status gate rilis

Diperbarui 29 Desember 2026. Semua angka di bawah berasal dari perintah yang dijalankan pada pohon kerja commit terakhir.

## Perintah dan hasil

| Perintah | Hasil |
|---|---|
| `npx vitest run` | 14 berkas, **807/807 tes lulus** |
| `npx tsc --noEmit` | bersih, tanpa galat |
| `npx eslint .` | **0 galat**, 1 peringatan lama (direktif eslint tak terpakai di `src/inti/fungsi/dasar.ts`) |
| `npm run build` | berhasil, `dist/` + `server/dist/server.mjs`; service worker mem-precache **89 aset** |
| `node skrip/e2e.mjs` (Chromium) | **15/15 lulus** (±126 detik) |
| `node skrip/e2e.mjs` (Firefox) | **15/15 lulus** (±383 detik; Playwright 1.62.1 + Firefox 1586) |
| `npm run e2e:excel` | **lulus** dengan Microsoft Excel 16.0 sungguhan |
| `npm run beban` | **lulus**: 30 pengguna serentak, 120 permintaan sukses, pembatas 429 bekerja |

Catatan lingkungan: Playwright di mesin ini tidak berada di `npm root -g`; e2e dijalankan dengan `EXCEL30_PLAYWRIGHT=C:/Users/acera/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright`. Firefox memakai executable yang tersedia lewat `EXCEL30_EXECUTABLE`.

## Bukti e2e browser

Chromium dan Firefox, 15 kasus yang sama:

1. Alur tamu baru → salah → perbaikan → tutup browser → lanjut, pada 360×800, 390×844, 768×1024, 1366×768.
2. Seluruh tugas pelajaran 2–5 dan bukti mandiri hari 1 lulus lewat antarmuka.
3. `SUM` lembar bebas berubah 50.000 → 67.000 saat input berubah.
4. CSV → PivotTable → slicer (aktif dan kosong) → grafik → unduh XLSX → impor XLSX → batalkan.
5. Semua halaman terbuka tanpa galat konsol/halaman dan tanpa melebar horizontal pada 360, 768, dan 1366 px. Satu-satunya 404 adalah `/api/sehat` pada server statis e2e; aplikasi menampilkan mode mandiri.
6. Profil tersimpan setelah muat ulang; tema gelap, ukuran teks, unduh cadangan JSON, hapus semua data, lalu pulihkan dari cadangan.
7. Offline penuh: setelah kunjungan pertama, pelajaran `h10-p1/a` yang belum pernah dibuka dan halaman Pustaka tetap termuat saat offline, termasuk setelah muat ulang.
8. Satu tantangan pusat latihan (`t-001`) diselesaikan lewat lembar dan tercatat selesai.
9. Ujian mandiri: mulai, kumpulkan kosong, hasil `Belum lulus` tampil, dan tetap ada setelah muat ulang.
10. Ulasan berselang: tugas yang diselesaikan dengan 3 petunjuk masuk daftar hari ini; diselesaikan lewat lembar ulasan dengan 0 petunjuk; daftar hari ini kosong dan tugas pindah ke jadwal berikutnya.
11. Ujian mode server + peninjau: server dengan token, simpan salinan ke server, kumpul kosong → `Belum lulus`, lalu serahan lengkap hasil penilai rujukan → antrean peninjau → nilai manual 6 (rekomendasi) dan 5 (visual) dengan catatan → `Tinjauan tersimpan. Lulus dengan 100 poin.`; API mengonfirmasi `keputusan=lulus`, `total=100`.
12. Aksesibilitas otomatis: axe-core 4.14.1, aturan WCAG 2.0 A/AA + 2.1 A/AA, pada 16 rute utama × 2 viewport × tema terang/gelap = **64 pemindaian, 0 pelanggaran**.

## Bukti Microsoft Excel asli

Dijalankan lewat `skrip/e2e-excel.mjs` + `skrip/verifikasi-excel.ps1` + `skrip/verifikasi-excel-ujian.ps1` pada Excel 16.0 (COM):

- Lembar bebas: ekspor XLSX dari aplikasi, dibuka di Excel → `A3 = SUM(A1:A2) = 30`, `B1 = A1*2 = 20`, `B2 = IF(A1>=15,"besar","kecil") = kecil`. Setelah `A1` diubah menjadi 15 di Excel dan dihitung ulang → `A3 = 35`, `B1 = 30`, `B2 = besar`. Berkas disimpan Excel, diimpor kembali ke aplikasi → nilai 35 tampil dan rumus `=SUM(A1:A2)` serta rumus `B2` tetap utuh di bilah rumus.
- Buku ujian 8 lembar: template ujian diekspor dari aplikasi, dibuka di Excel tanpa galat, seluruh 8 lembar terbaca (`Petunjuk, transaksi, produk, Bersih, Pengecualian, Analisis, Dashboard, Jawaban`), rumus lintas lembar `=SUM(transaksi!E2:E200)` ditambahkan di `Jawaban!B11` dan menghasilkan angka; berkas disimpan Excel lalu diimpor kembali ke editor ujian dan nilainya tampil di `Jawaban!B11`.

## Bukti beban server

`node skrip/uji-beban.mjs` terhadap `server/dist/server.mjs` + data sementara:

- 30 pengguna serentak × 4 permintaan (`mulai`, `simpan`, `kumpul` kosong, `ambil`) = **120 permintaan sukses** dalam **0,95 detik**.
- Latensi: p50 **244 ms**, p95 **371 ms**, maks **384 ms**, rata-rata **221 ms** (mesin Celeron N5100, 4 inti).
- 30 berkas arsip percobaan tersimpan benar.
- Permintaan ke-121 ditolak **429** oleh pembatas laju bawaan.

## Status gate

| Gate | Status | Bukti / celah |
|---|---|---|
| Materi 30 hari siap belajar | LULUS | `tests/unit/konten.test.ts`; 807 tes lulus |
| Alur tamu di HP/desktop dan lanjut setelah ditutup | LULUS (Chromium + Firefox) | 4 ukuran layar; belum di HP fisik |
| Rumus tetap benar saat input berubah | LULUS | e2e SUM, unit mutasi, dan Excel asli `A1 10→15` |
| Bank latihan 100 tantangan + 10 simulasi | LULUS | `tests/unit/bank.test.ts`, e2e tantangan |
| Tutor lokal (petunjuk + diagnosis) | LULUS | `tests/unit/penilai.test.ts`; baris tutor tampil |
| Ulasan adaptif | LULUS | `tests/unit/ulasan.test.ts` + e2e ulasan |
| Ujian akhir: rubrik, penilai, server, halaman | LULUS | `tests/unit/ujian.test.ts`, `server.test.ts`, e2e mandiri + resmi + peninjau |
| Dashboard, buku kesalahan, pencapaian | LULUS | `tests/unit/analitik.test.ts`, e2e halaman |
| Ekspor XLSX/CSV dan cadangan JSON | LULUS | e2e analisis/pengaturan + Excel 16.0 asli |
| Mode offline | LULUS | 89 aset di-precache; e2e pelajaran belum pernah dibuka + reload |
| Kunci ujian tidak ada di build | LULUS | grep `dist/`; `server.test.ts` |
| Keamanan berkas statis server | LULUS | `tests/unit/server.test.ts` (CSP, traversal, symlink, metode) |
| Aksesibilitas otomatis WCAG A/AA | LULUS | axe 64 pemindaian, 0 pelanggaran, terang + gelap |
| Aksesibilitas manual (pembaca layar) | BELUM DIUJI | Tidak ada NVDA/VoiceOver di lingkungan ini |
| Lintas peramban | SEBAGIAN | Chromium + Firefox lulus; Safari/WebKit belum (tidak ada binary WebKit di mesin Windows ini) |
| Excel asli | LULUS (lingkup dasar) | Excel 16.0: rumus, format, lintas lembar, 8 lembar ujian; PivotTable/grafik native XLSX tidak diekspor |
| Ketahanan server | LULUS (beban ringan) | 30 serentak, 120 permintaan, 429 bekerja; belum uji rendam berjam-jam |
| ZIP rilis final | ADA | `rilis/excel-30-app-final.zip` (di-ignore, tidak di-commit) |

## Keterbatasan yang diketahui

- Kunci ujian varian A–E ada di repo publik. Ujian resmi membutuhkan varian dan kunci baru di luar repo.
- Ujian mode server menyimpan percobaan berdasarkan UUID acak tanpa akun; belum ada autentikasi peserta; pembatas laju per alamat IP.
- PivotTable, grafik, slicer, dan format bersyarat hanya ada di simulator; XLSX mengekspornya sebagai nilai/sel biasa.
- Mode offline memerlukan kunjungan online pertama untuk memasang service worker dan precache; pembaruan aplikasi tetap butuh internet.
- Safari/WebKit, HP fisik dengan keyboard asli, dan pembaca layar manual belum diuji.
- Belum ada lisensi proyek.
