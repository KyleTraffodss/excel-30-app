# Laporan QA dan status gate rilis

Diperbarui 29 Desember 2026. Semua angka di bawah berasal dari perintah yang dijalankan pada pohon kerja commit terakhir.

## Perintah dan hasil

| Perintah | Hasil |
|---|---|
| `npx vitest run` | 14 berkas, 807 tes lulus |
| `npx tsc --noEmit` | bersih, tanpa galat |
| `npx eslint .` | 0 galat, 1 peringatan (direktif eslint tak terpakai di `src/inti/fungsi/dasar.ts`) |
| `npm run build` | berhasil, `dist/` 638 KB, `server/dist/server.mjs` |
| `node skrip/e2e.mjs` | 12/12 lulus di Chromium (±57 detik) |

Catatan lingkungan: Playwright di mesin ini tidak berada di `npm root -g`, jadi e2e dijalankan dengan `EXCEL30_PLAYWRIGHT=C:/Users/acera/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright`.

## Bukti e2e (Chromium)

1. Alur tamu baru → salah → perbaikan → tutup browser → lanjut, pada 360×800, 390×844, 768×1024, 1366×768.
2. Seluruh tugas pelajaran 2–5 dan bukti mandiri hari 1 lulus lewat antarmuka.
3. `SUM` lembar bebas berubah 50.000 → 67.000 saat input berubah.
4. CSV → PivotTable → slicer (aktif dan kosong) → grafik → unduh XLSX → impor XLSX → batalkan.
5. Semua halaman terbuka tanpa galat konsol/halaman dan tanpa melebar horizontal pada 360, 768, dan 1366 px. Satu-satunya 404 adalah `/api/sehat` pada server statis e2e (server ujian tidak berjalan di sana); aplikasi menampilkan mode mandiri.
6. Profil tersimpan setelah muat ulang; tema gelap, ukuran teks, unduh cadangan JSON, hapus semua data, lalu pulihkan dari cadangan.
7. Offline: halaman Bantuan termuat lagi setelah peramban diputus dari jaringan.
8. Satu tantangan pusat latihan (`t-001`) diselesaikan lewat lembar dan tercatat selesai.
9. Ujian mandiri: mulai, kumpulkan kosong, hasil `Belum lulus` tampil, dan tetap ada setelah muat ulang.

## Status gate

| Gate | Status | Bukti / celah |
|---|---|---|
| Materi 30 hari siap belajar | LULUS | `tests/unit/konten.test.ts` menjalankan demo, solusi, alternatif, varian, dan jawaban keliru semua tugas; 807 tes lulus |
| Alur tamu di HP/desktop dan lanjut setelah ditutup | LULUS (Chromium) | 4 ukuran layar di e2e; belum di HP fisik |
| Rumus tetap benar saat input berubah | LULUS | e2e SUM dan pemeriksaan mutasi di penilai |
| Bank latihan 100 tantangan + 10 simulasi | LULUS | `tests/unit/bank.test.ts`, e2e satu tantangan |
| Tutor lokal (petunjuk + diagnosis) | LULUS | `tests/unit/penilai.test.ts`; baris tutor tampil di umpan balik |
| Ulasan adaptif | SEBAGIAN | Logika interval dan kalender teruji (`tests/unit/ulasan.test.ts`); alur mengerjakan ulasan lewat browser belum diuji e2e |
| Ujian akhir: rubrik, penilai, server, halaman | SEBAGIAN | `tests/unit/ujian.test.ts`, `tests/unit/server.test.ts`, e2e mode mandiri; alur server + peninjau di browser dan uji beban belum diuji |
| Dashboard, buku kesalahan, pencapaian | LULUS (Chromium) | `tests/unit/analitik.test.ts`, e2e semua halaman |
| Ekspor XLSX/CSV dan cadangan JSON | LULUS (Chromium) | e2e analisis dan pengaturan |
| Mode offline | SEBAGIAN | Halaman yang pernah dibuka termuat offline di Chromium; materi yang belum pernah dibuka belum |
| Kunci ujian tidak ada di build | LULUS | grep `dist/` tidak menemukan `laba_kotor`/`kunci_*`; `server.test.ts` memeriksa respons API |
| Keamanan berkas statis server | LULUS | `tests/unit/server.test.ts` (CSP, traversal, symlink, metode) |
| Aksesibilitas | SEBAGIAN | Peran grid, label, fokus, target 44 px; axe dan pembaca layar belum dijalankan |
| Lintas peramban | BELUM DIUJI | Hanya Chromium; Firefox/WebKit tidak dijalankan |
| Excel asli | BLOCKED | Tidak ada Excel di lingkungan ini |
| Kesesuaian PivotTable/grafik native di XLSX | BELUM | Impor/ekspor XLSX mengubah pivot menjadi sel biasa |
| Ketahanan server banyak pengguna | BELUM DIUJI | Tidak ada uji beban |
| ZIP rilis final | ADA | `rilis/excel-30-app-final.zip` (tidak di-commit karena `.gitignore`) |

## Keterbatasan yang diketahui

- Kunci ujian varian A–E ada di repo publik. Ujian resmi membutuhkan varian dan kunci baru di luar repo.
- Ujian mode server menyimpan percobaan berdasarkan UUID acak tanpa akun; belum ada autentikasi peserta dan pembatasan laju berbasis alamat.
- Sel aktif kembali ke sel awal setelah muat ulang halaman.
- PivotTable, grafik, slicer, dan format bersyarat hanya ada di simulator; XLSX mengekspornya sebagai nilai/sel biasa.
- Belum ada lisensi proyek.
