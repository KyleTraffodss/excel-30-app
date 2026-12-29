# Excel 30 Hari

Website belajar Excel berbahasa Indonesia untuk pemula total: 30 hari, latihan langsung di lembar kerja, tanpa akun.

> **Status:** seluruh materi hari 1–30, 100 tantangan, 10 simulasi, jadwal ulasan, ujian akhir (mandiri dan server + penilai), dashboard belajar, impor/ekspor CSV/XLSX, cadangan JSON, dan mode offline penuh sudah tersedia. Bukti uji, batas yang belum diuji, dan keputusan tercatat di [PROGRESS.md](PROGRESS.md) dan [docs/QA.md](docs/QA.md).

| Bagian | Status |
|---|---|
| Mesin spreadsheet (rumus, tumpahan, tabel, pivot, grafik, undo) | Jalan, teruji otomatis dan browser |
| Penilai jawaban dengan umpan balik spesifik dan tutor lokal | Jalan, teruji otomatis dan di Chromium |
| Penyimpanan lokal dan cadangan | Jalan, teruji di Chromium |
| Materi | 30 hari, 150 pelajaran, 30 bukti mandiri, 4 proyek |
| Pusat latihan | 100 tantangan, 10 simulasi |
| Ulasan berselang | Jalan, teruji otomatis dan e2e |
| Ujian akhir: penilai, server, halaman, peninjau | Jalan, teruji otomatis dan e2e |
| Dashboard, buku kesalahan, pencapaian, profil, pengaturan | Jalan, teruji di tiga mesin browser + axe WCAG 2A/AA |
| Impor/ekspor CSV/XLSX dan cadangan JSON | Jalan, diuji dengan Microsoft Excel 16.0 sungguhan |
| Mode offline | Seluruh 89 aset build di-precache; materi belum pernah dibuka tetap termuat saat server dimatikan |
| Chromium, Firefox, WebKit | **17/17 uji browser lulus di ketiganya** |
| Ketahanan server | 30 pengguna serentak lulus; rendam 60 dtk / 9.606 permintaan tanpa galat; pembatas 429 bekerja |
| HP fisik, pembaca layar manual, Safari macOS/iOS asli | Belum diuji |
| PivotTable/grafik/slicer native di file XLSX | Terbatas: diekspor sebagai sel/nilai biasa; diberi tahu di dialog ekspor |

## Menjalankan

Butuh Node.js 22 atau lebih baru.

```bash
git clone https://github.com/KyleTraffodss/excel-30-app
cd excel-30-app
npm ci
npm run dev
```

Buka alamat yang muncul di terminal, lalu tekan **Mulai dari nol**.

Untuk menjalankan hasil build beserta server penilaian ujian:

```bash
npm run build
npm start      # bawaan http://127.0.0.1:4173
```

Di Windows, klik dua kali **`jalankan.bat`**. Skrip memeriksa Node.js 22+, memasang dependensi bila perlu, membangun aplikasi bila `dist\` belum ada, menjalankan server, lalu membuka `http://127.0.0.1:4173` di browser. Tutup jendela atau tekan Ctrl+C untuk menghentikan server. Set `PORT`, `HOST`, atau `EXCEL30_BUKA=0` sebelumnya bila perlu (misalnya `HOST=0.0.0.0` untuk menguji dari HP di Wi-Fi yang sama).

Aktifkan peninjau manual dengan token minimal 16 karakter:

```bash
EXCEL30_TOKEN_PENILAI='token-penilai-andalan-123' npm start
```

## Memeriksa

```bash
npm test            # 807 tes unit dan fuzz
npm run typecheck   # pemeriksaan tipe
npm run lint        # 0 galat (1 peringatan lama)
npm run build       # aplikasi + server + precache aset
npm run e2e         # 17 uji browser (Chromium bawaan; Firefox/WebKit lewat env)
npm run e2e:excel   # bukti Microsoft Excel asli (Windows + Excel terpasang)
npm run beban       # 30 pengguna serentak + pembatas 429
npm run rendam      # uji rendam 4 pengguna × 60 dtk (atur lewat EXCEL30_RENDAM_DETIK/PENGGUNA)
```

`npm run e2e` mencari Playwright di proyek, lalu instalasi global. Bila Playwright berada di lokasi lain, set `EXCEL30_PLAYWRIGHT`. Variabel lain: `EXCEL30_BROWSER`, `EXCEL30_EXECUTABLE`, `EXCEL30_CASE`.

Contoh Firefox dan WebKit di mesin pengembangan ini (Playwright 1.62.1 dengan binary yang sesuai: Firefox 153.0 dan WebKit 26.5):

```bash
EXCEL30_PLAYWRIGHT='C:/Users/acera/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright' EXCEL30_BROWSER=firefox node skrip/e2e.mjs
EXCEL30_PLAYWRIGHT='C:/Users/acera/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright' EXCEL30_BROWSER=webkit node skrip/e2e.mjs
```

Jika binary belum ada, pasang lewat Playwright yang sama: `node <folder-playwright>/cli.js install firefox webkit`. `EXCEL30_EXECUTABLE` masih bisa dipakai untuk menunjuk binary lain.

## Susunan folder

| Folder | Isi |
|---|---|
| `src/inti/` | Mesin spreadsheet, tanpa DOM |
| `src/penilai/` | Pemeriksa jawaban dan diagnosis kesalahan |
| `src/konten/` | Materi 30 hari, bank latihan, peta |
| `src/simpan/` | Penyimpanan di browser (IndexedDB) |
| `src/ui/` | Tampilan, halaman, grid, tutor, ulasan |
| `src/ujian/`, `server/` | Ujian akhir dan server penilaian opsional |
| `skrip/` | Build server, harness e2e, bukti Excel, uji beban dan uji rendam |
| `tests/` | Tes unit dan uji browser |
| `docs/` | Kontrak, desain, keputusan mesin, laporan QA |

## Yang perlu diketahui

- **Data belajar** disimpan di browser perangkatmu, tidak dikirim ke mana pun. Ujian mode server hanya mengirim data bila kamu memilihnya.
- **Kunci ujian varian A–E terlihat di repo ini** (`server/kunci/`), jadi hanya cocok untuk latihan. Ujian resmi butuh soal dan kunci baru di luar repo.
- **Microsoft Excel asli:** ekspor/impor XLSX dasar dan buku ujian 8 lembar sudah dihitung di Excel 16.0. PivotTable, grafik, dan slicer native belum ikut diekspor; nilainya diekspor sebagai sel biasa dan diperiksa peninjau.
- **Mode offline:** setelah halaman pertama dibuka dengan internet, seluruh 89 aset build disimpan; aset ber-hash dilayani dari cache, navigasi memakai jaringan dengan batas waktu lalu cache. Diuji dengan mematikan server pada Chromium, Firefox, dan WebKit. Pembaruan aplikasi tetap butuh internet.
- **Server ujian:** nomor percobaan UUID acak tanpa akun; pembatas bawaan 120 permintaan API per menit per alamat (bisa diatur lewat `EXCEL30_BATAS_MENIT`). Jalankan di belakang reverse proxy TLS untuk pemakaian publik. Uji rendam 60 detik / 9.606 permintaan lulus; memori naik 54 → 104 MiB karena 2.882 arsip.
- **Browser:** Chromium 151, Firefox 153, dan WebKit 26.5 (Windows) lulus 17/17. Safari macOS/iOS asli, HP fisik, dan pembaca layar manual (NVDA/VoiceOver) belum diuji; axe WCAG 2A/AA, navigasi papan ketik, pohon aksesibilitas, dan sentuhan seluler sudah diuji otomatis.
- Proyek ini tidak berafiliasi dengan Microsoft dan tidak memberi sertifikasi resmi.
- Lisensi: hak cipta pribadi pemilik repositori; lihat [LICENSE](LICENSE).
