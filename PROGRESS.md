# PROGRESS • excel30-app

**Aturan kerja (28 Des 2026, permintaan pengguna):** maksimal 2 subagent; setiap perubahan sekecil apa pun wajib di-commit. Gelombang 1 dimulai dengan 6 subagent, empat dihentikan (kurikulum, spreadsheet, tutor, QA); yang lanjut: asesmen dan pengalaman.

## Checkpoint 0 — fondasi (28 Des 2026)
- Paket sumber diekstrak ke `/home/user/paket/Excel30` (hanya-baca), SHA256SUMS cocok, `python3 verifikasi.py` lulus. Batasnya: hanya integritas, struktur, dan hitungan bisnis; rumus tidak dijalankan, alasan karantina tidak diperiksa.
- Uji kelayakan mesin memakai 12 fixture `qa/kasus.json`: lihat `docs/keputusan-mesin.md`.
- Mesin sendiri di `src/inti/`; 20 tes unit lulus (`npx vitest run`), termasuk 12 fixture + jawaban keliru.
- Berikutnya: gelombang 1 (enam subagent) → fondasi UI, penilai, penyimpanan, hari 1–7.

## Keputusan: repo publik (28 Des 2026)
Repo https://github.com/KyleTraffodss/excel-30-app bersifat publik atas keputusan pengguna. `server/kunci/kunci_A–E.json` ikut terlihat, jadi kelima varian ini TIDAK rahasia. Gate "kunci ujian tidak bocor" hanya berlaku untuk antarmuka/build (`dist/`), bukan repo. Ujian resmi butuh varian dan kunci baru di luar repo.

## Checkpoint 1 (28 Des 2026)
| Bagian | Status | Bukti |
|---|---|---|
| Mesin inti | jalan | `tests/unit/inti.test.ts`, fuzz 60 benih × 60 aksi (`tests/independen/fuzz-inti.test.ts`) |
| Penyimpanan lokal | jalan, belum dicoba di browser | `tests/unit/simpan.test.ts` (6 tes) |
| Penilai + diagnosis | jalan | `tests/unit/penilai*.test.ts` |
| Materi | hari 1 dari 30 | `tests/unit/konten.test.ts` menjalankan semua solusi, varian, jawaban keliru |
| Grid, kelas, beranda | dikerjakan peran 4 | belum diuji |
| Ujian + server | dikerjakan peran 3 | belum diuji |

Uji: `npx vitest run` → 120 lulus. Bug mayor yang ditemukan fuzz dan diperbaiki: undo setelah undo struktur menulis ke lembar yang salah.
Tertunda: hari 2–30, pustaka fungsi belum dibandingkan dengan LibreOffice, pivot, CSV/XLSX, tutor/ulasan, offline, dataset, 100 tantangan, 10 simulasi, seluruh gate.
Berikutnya: integrasikan UI, uji alur tamu di browser, lalu hari 2–7.

**Temuan terbuka M-01 (minor):** fuzz diperluas (`FUZZ_BENIH=1000:200`) gagal di 1/200 benih (1032): bila beberapa siklus saling tumpang tindih, sel mana yang ditandai `#SIKLUS!` bisa berbeda setelah undo. Data tidak hilang. Perbaikan: tandai per komponen terhubung kuat.

## Checkpoint 2 (28 Des 2026): alur pertama terbukti di browser
- `node skrip/e2e.mjs` 6/6 lulus (Chromium, ±5 detik): tamu → salah di B1 → pesan spesifik → Batalkan → benar → browser ditutup → dibuka lagi → lanjut, pada 360×800, 390×844, 768×1024, 1366×768; seluruh tugas pelajaran 2–5 + bukti hari 1; SUM 50000 → 67000 setelah B6 diubah (lembar bebas). Tanpa galat konsol, permintaan luar, atau halaman melebar.
- `npx vitest run` 153/153. Tangkapan layar: `bukti/ui-g1/`.
- BELUM DIUJI: HP fisik dan keyboard virtual asli, pembaca layar, Firefox/Safari, axe, uji performa di browser. BLOCKED: Excel asli.
- Keterbatasan: tanpa UI grafik/pivot/slicer/format bersyarat; sel aktif kembali ke awal setelah refresh.
- Subagent: gelombang 1 selesai, tidak ada yang berjalan.
- Berikutnya: hari 2–7 (termasuk SUM hari 6 dan Proyek 1), lalu tutor/ulasan dan offline, lalu pivot dan hari 8–28.

## Checkpoint 3 (29 Des 2026): seluruh 30 hari dan fitur utama tersambung
- Materi hari 2–30 (referensi, logika, tanggal, teks, lookup, tabel, validasi, larik dinamis, pivot, visual, impor, komunikasi), 4 proyek (hari 7/14/21/28), 100 tantangan, 10 simulasi, data CSV latihan, dan kunci ujian varian A–E sudah di repo.
- Halaman baru tersambung: Latihan, Proyek, Ulasan, Ujian akhir + peninjau, Analitik, BukuKesalahan, Pencapaian, Profil, Pengaturan (cadangan/pulihkan/hapus), Bantuan, Pustaka fungsi. `src/ui/gaya/ujian.css` yang hilang ditambahkan (build sempat gagal).
- Tutor lokal: baris petunjuk `arahan(kode)` tampil di umpan balik jawaban salah.
- Offline: `public/sw.js` (network-first, cache fallback) didaftarkan saat production; halaman yang pernah dibuka termuat offline.
- Uji: `npx vitest run` 807/807 (14 berkas); `npx tsc --noEmit` bersih; `npx eslint .` 0 galat (1 peringatan lama); `npm run build` berhasil; `node skrip/e2e.mjs` 12/12 lulus (±57 dtk) dengan `EXCEL30_PLAYWRIGHT` menunjuk Playwright di omniroute.
- E2E baru: semua halaman di 360/768/1366, profil + pengaturan + cadangan/pulihkan/reset, offline, satu tantangan pusat latihan, ujian mandiri kumpulkan kosong + hasil tersimpan.
- Perbaikan uji: selector `Lainnya` dibedakan antara navigasi dan toolbar grid; label select dicocokkan lewat awalan (Playwright menyertakan teks opsi); tombol Tutup dialog dibatasi; symlink uji Windows memakai junction; cadangan memakai amplop `{format,versi,checksum,isi}`.
- Perintah e2e di mesin ini: `EXCEL30_PLAYWRIGHT='C:/Users/acera/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright' node skrip/e2e.mjs`.
- BELUM DIUJI: Firefox/Safari, HP fisik, pembaca layar, axe, uji beban server, alur ulasan dan ujian mode server lewat browser. BLOCKED: Excel asli.
- Laporan lengkap: `docs/QA.md`. Paket ZIP: `rilis/excel-30-app-final.zip` (tidak di-commit).

## Checkpoint 4 (29 Des 2026): gate yang tersisa diverifikasi ulang
- Microsoft Excel 16.0 tersedia lewat COM. `npm run e2e:excel` lulus: lembar bebas diekspor, dihitung di Excel (`SUM=30`, `A1*2=20`, `IF=kecil`), `A1` diubah 10→15 → `A3=35`, `B1=30`, `B2=besar`; berkas Excel diimpor kembali dengan nilai dan rumus utuh. Template ujian 8 lembar juga dibuka di Excel, rumus lintas lembar `=SUM(transaksi!E2:E200)` di `Jawaban!B11` menghasilkan angka, lalu diimpor kembali ke editor ujian.
- `npm run beban`: 30 pengguna serentak × 4 permintaan = 120 permintaan sukses dalam 0,95 dtk; p50 244 ms, p95 371 ms, maks 384 ms; 30 berkas tersimpan; permintaan ke-121 mendapat 429.
- Aksesibilitas: axe-core 4.14.1 WCAG 2.0/2.1 A+AA pada 16 rute × 2 viewport × tema terang/gelap = 64 pemindaian, 0 pelanggaran. Kartu capaian yang belum terbuka tidak lagi memakai opacity rendah.
- E2E baru: ulasan berselang (hint 3 → daftar hari ini → selesai lewat lembar ulasan → jadwal pindah berikutnya), ujian mode server + peninjau (simpan salinan, kumpul kosong, serahan lengkap → antrean → nilai manual 6+5 → lulus 100), offline penuh (89 aset di-precache di `dist/sw.js` oleh `skrip/bangun-server.mjs`; pelajaran yang belum pernah dibuka dan muat ulang tetap termuat).
- `node skrip/e2e.mjs` Chromium: 15/15 lulus (±126 dtk). Firefox: 15/15 lulus (±383 dtk) dengan Playwright 1.62.1 + `EXCEL30_EXECUTABLE=.../firefox-1586/firefox/firefox.exe`; tugas Hari 1 dibatasi 3 konteks paralel dan batas waktu 20 dtk khusus Firefox, lalu lulus penuh.
- `npx vitest run`: 807/807 (14 berkas). `npx tsc --noEmit`: bersih. `npx eslint .`: 0 galat, 1 peringatan lama. `npm run build`: berhasil, 89 aset precache.
- Masih belum: Safari/WebKit (tidak ada binary), HP fisik, pembaca layar manual, uji rendam server berjam-jam, PivotTable/grafik native di XLSX, lisensi.
- Semua perubahan kecil di-commit dan di-push ke `https://github.com/KyleTraffodss/excel-30-app` (branch `main`).
- Laporan lengkap: `docs/QA.md`.

## Checkpoint 5 (29 Des 2026): WebKit, papan ketik, sentuhan, uji rendam, dan lisensi pribadi
- WebKit 26.5 (Playwright 1.62.1 revisi 2336) dipasang; Firefox 153.0 (revisi 1538) disesuaikan dengan Playwright yang sama. Hasil akhir tiap browser: Chromium 17/17 (±135 dtk), Firefox 17/17 (±410 dtk), WebKit 17/17 (±169 dtk).
- Dua kegagalan WebKit awal diperbaiki: (1) test Hari 1 memakai batas waktu 20 dtk seperti Firefox; (2) service worker diubah ke cache-first untuk aset ber-hash dan jaringan-dengan-batas-1,5-dtk lalu cache untuk navigasi, karena `setOffline` WebKit memblokir balasan service worker. Test offline kini memakai server statis khusus yang benar-benar dihentikan; lulus di tiga browser.
- Peringatan konsol WebKit `interactive-widget` tidak dikenal disaring di listener e2e; meta viewport Android dipertahankan.
- Dua e2e baru: `papan-ketik.e2e.mjs` (Tab ke grid, panah, F2, Enter, Ctrl+Z, `ariaSnapshot`) dan sentuhan HP (ketuk sel + bilah rumus, `=1+2` → 3).
- `npm run rendam`: 4 pengguna × 60 dtk = 2.882 siklus / 9.606 permintaan, status 201=2882 · 200=6724, 0 galat 5xx, p50 29 ms, p95 43 ms, p99 50 ms, maks 116 ms, memori server 54 → 104 MiB, 2.882 arsip. Server menerima `EXCEL30_BATAS_MENIT` untuk kebutuhan uji/operasi.
- `npm run beban` terakhir: 30 pengguna serentak, 120 permintaan sukses, 2,21 dtk, p50 504 ms, p95 834 ms, maks 864 ms; permintaan ke-121 ditolak 429. Run sebelumnya 0,95 dtk; variasi flush disk.
- `npm run e2e:excel` tetap lulus dengan Excel 16.0 (lembar bebas + buku ujian 8 lembar).
- Verifikasi akhir: `npx vitest run` 807/807 (14 berkas); `npx tsc --noEmit` bersih; `npx eslint .` 0 galat, 1 peringatan lama; `npm run build` berhasil (89 aset precache).
- `LICENSE` ditambahkan: hak cipta pribadi pemilik repositori, tanpa lisensi publik.
- Masih belum dapat diuji di lingkungan ini: Safari macOS/iOS asli, HP fisik dengan keyboard asli, pembaca layar manual (NVDA/VoiceOver). PivotTable/grafik/slicer native di XLSX tetap diekspor sebagai sel/nilai biasa dan diberi tahu di dialog ekspor. Uji rendam baru 60 detik.
- Laporan lengkap: `docs/QA.md`.
