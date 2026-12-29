# Excel 30 Hari

Website belajar Excel berbahasa Indonesia untuk pemula total: 30 hari, latihan langsung di lembar kerja, tanpa akun.

> **Status:** seluruh materi hari 1–30, 100 tantangan, 10 simulasi, jadwal ulasan, ujian akhir, dashboard belajar, impor/ekspor CSV/XLSX, cadangan JSON, dan mode offline sudah tersedia. Bukti uji, batas yang belum diuji, dan keputusan tercatat di [PROGRESS.md](PROGRESS.md) dan [docs/QA.md](docs/QA.md).

| Bagian | Status |
|---|---|
| Mesin spreadsheet (rumus, tumpahan, tabel, pivot, grafik, undo) | Jalan, teruji otomatis |
| Penilai jawaban dengan umpan balik spesifik dan tutor lokal | Jalan, teruji otomatis dan di Chromium |
| Penyimpanan lokal dan cadangan | Jalan, teruji di Chromium |
| Materi | 30 hari, 150 pelajaran, 30 bukti mandiri, 4 proyek |
| Pusat latihan | 100 tantangan, 10 simulasi |
| Ulasan berselang | Jalan, teruji otomatis; alur halaman belum diuji e2e |
| Ujian akhir: penilai, server, halaman mandiri | Jalan, teruji otomatis dan e2e mode mandiri |
| Dashboard, buku kesalahan, pencapaian, profil, pengaturan | Jalan, teruji di Chromium |
| Impor/ekspor CSV/XLSX dan cadangan JSON | Jalan, teruji di Chromium |
| Mode offline | Halaman yang pernah dibuka tetap termuat; teruji di Chromium |
| Excel asli, pembaca layar, Firefox/Safari, beban server | Belum diuji |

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

## Memeriksa

```bash
npm test            # 807 tes unit dan fuzz
npm run typecheck   # pemeriksaan tipe
npm run lint        # 0 galat
npm run build       # aplikasi + server
npm run e2e         # 12 uji browser Chromium, butuh Playwright
```

`npm run e2e` mencari Playwright di proyek, lalu instalasi global. Bila Playwright berada di lokasi lain, set `EXCEL30_PLAYWRIGHT`. Variabel lain: `EXCEL30_BROWSER`, `EXCEL30_EXECUTABLE`, `EXCEL30_CASE`.

## Susunan folder

| Folder | Isi |
|---|---|
| `src/inti/` | Mesin spreadsheet, tanpa DOM |
| `src/penilai/` | Pemeriksa jawaban dan diagnosis kesalahan |
| `src/konten/` | Materi 30 hari, bank latihan, peta |
| `src/simpan/` | Penyimpanan di browser (IndexedDB) |
| `src/ui/` | Tampilan, halaman, grid, tutor, ulasan |
| `src/ujian/`, `server/` | Ujian akhir dan server penilaian opsional |
| `tests/` | Tes unit dan uji browser |
| `docs/` | Kontrak, desain, keputusan mesin, laporan QA |

## Yang perlu diketahui

- **Data belajar** disimpan di browser perangkatmu, tidak dikirim ke mana pun. Ujian mode server hanya mengirim data bila kamu memilihnya.
- **Kunci ujian varian A–E terlihat di repo ini** (`server/kunci/`), jadi hanya cocok untuk latihan. Ujian resmi butuh soal dan kunci baru di luar repo.
- **Belum diuji di Microsoft Excel asli.** Lembar latihan di sini adalah simulasi. Impor/ekspor XLSX membawa rumus dan format dasar, bukan PivotTable atau grafik native.
- Mode offline menyimpan halaman yang pernah dibuka; materi hari yang belum pernah dibuka tetap perlu internet.
- Proyek ini tidak berafiliasi dengan Microsoft dan tidak memberi sertifikasi resmi.
- Lisensi proyek belum ditentukan.
