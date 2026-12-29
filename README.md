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
| Dashboard, buku kesalahan, pencapaian, profil, pengaturan | Jalan, teruji di Chromium + axe WCAG 2A/AA |
| Impor/ekspor CSV/XLSX dan cadangan JSON | Jalan, diuji dengan Microsoft Excel 16.0 sungguhan |
| Mode offline | Seluruh 89 aset build di-precache; materi belum pernah dibuka tetap termuat |
| Firefox | 15/15 uji browser lulus |
| Ketahanan server | 30 pengguna serentak lulus; pembatas 429 bekerja |
| Safari/WebKit, HP fisik, pembaca layar manual | Belum diuji |
| PivotTable/grafik native di file XLSX | Terbatas: diekspor sebagai sel/nilai biasa |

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
npm run e2e         # 15 uji browser (Chromium bawaan; Firefox lewat env)
npm run e2e:excel   # bukti Microsoft Excel asli (Windows + Excel terpasang)
npm run beban       # 30 pengguna serentak + pembatas 429
```

`npm run e2e` mencari Playwright di proyek, lalu instalasi global. Bila Playwright berada di lokasi lain, set `EXCEL30_PLAYWRIGHT`. Variabel lain: `EXCEL30_BROWSER`, `EXCEL30_EXECUTABLE`, `EXCEL30_CASE`.

Contoh Firefox di mesin pengembangan ini:

```bash
EXCEL30_PLAYWRIGHT='C:/Users/acera/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright' \
EXCEL30_BROWSER=firefox \
EXCEL30_EXECUTABLE='C:/Users/acera/AppData/Local/ms-playwright/firefox-1586/firefox/firefox.exe' \
node skrip/e2e.mjs
```

## Susunan folder

| Folder | Isi |
|---|---|
| `src/inti/` | Mesin spreadsheet, tanpa DOM |
| `src/penilai/` | Pemeriksa jawaban dan diagnosis kesalahan |
| `src/konten/` | Materi 30 hari, bank latihan, peta |
| `src/simpan/` | Penyimpanan di browser (IndexedDB) |
| `src/ui/` | Tampilan, halaman, grid, tutor, ulasan |
| `src/ujian/`, `server/` | Ujian akhir dan server penilaian opsional |
| `skrip/` | Build server, harness e2e, bukti Excel, uji beban |
| `tests/` | Tes unit dan uji browser |
| `docs/` | Kontrak, desain, keputusan mesin, laporan QA |

## Yang perlu diketahui

- **Data belajar** disimpan di browser perangkatmu, tidak dikirim ke mana pun. Ujian mode server hanya mengirim data bila kamu memilihnya.
- **Kunci ujian varian A–E terlihat di repo ini** (`server/kunci/`), jadi hanya cocok untuk latihan. Ujian resmi butuh soal dan kunci baru di luar repo.
- **Microsoft Excel asli:** ekspor/impor XLSX dasar dan buku ujian 8 lembar sudah dihitung di Excel 16.0. PivotTable, grafik, dan slicer native belum ikut diekspor; nilainya diekspor sebagai sel biasa dan diperiksa peninjau.
- **Mode offline:** setelah halaman pertama dibuka dengan internet, seluruh 89 aset build disimpan sehingga semua hari bisa dibuka tanpa jaringan. Pembaruan aplikasi tetap butuh internet.
- **Server ujian:** nomor percobaan UUID acak tanpa akun; pembatas bawaan 120 permintaan API per menit per alamat. Jalankan di belakang reverse proxy TLS untuk pemakaian publik.
- Belum diuji di Safari/WebKit (tidak ada binary di mesin Windows ini), HP fisik, dan pembaca layar manual (axe WCAG otomatis lulus).
- Proyek ini tidak berafiliasi dengan Microsoft dan tidak memberi sertifikasi resmi.
- Lisensi proyek belum ditentukan.
