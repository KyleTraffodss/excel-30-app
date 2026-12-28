# Keputusan mesin spreadsheet, grid, dan berkas

Diuji 28 Desember 2026, Node 22.24, 12 fixture `qa/kasus.json` (hasil awal + setelah perubahan). Versi dan lisensi dibaca dari registry npm dan berkas LICENSE paket terpasang.

| Kandidat | Versi | Lisensi | Fixture | Catatan terukur |
|---|---|---|---|---|
| HyperFormula | 4.0.0 | Proprietary (LICENSE.txt) | 0/12 | Menolak kunci `gpl-v3`; fitur CRUD terkunci |
| HyperFormula | 3.5.0 | GPL-3.0-only | 12/12 | 423 fungsi; tidak ada XMATCH, LET, LAMBDA, SORTBY, TEXTSPLIT. Copyleft mengikat seluruh aplikasi yang didistribusikan. Bundel penuh ±1,1 MB |
| fast-formula-parser | 1.0.19 | MIT | 8/12 | Tidak ada SUMIFS, XLOOKUP, UNIQUE; TRIM tidak merapatkan spasi tengah; rilis terakhir 2023 |
| **Mesin sendiri (`src/inti`)** | 0.1 | milik proyek | **12/12** | Tumpahan, tabel terstruktur, siklus, LET/LAMBDA; rincian galat berbahasa Indonesia untuk tutor |
| ExcelJS | 4.4.0 | MIT | — | 948 KB min; `npm audit`: rantai `uuid`/`unzipper` bermasalah; rumus dinamis ditulis tanpa metadata larik |
| SheetJS `xlsx` (npm) | 0.18.5 | Apache-2.0 | — | 882 KB; dua advisory tingkat tinggi tanpa perbaikan di npm |
| fflate | 0.8.4 | MIT | — | Hanya ZIP; dipakai dengan pembaca/penulis XLSX terbatas buatan sendiri |

Grid: FortuneSheet 1.0.4 (MIT, 8,2 MB terbongkar) dan Univer core 1.7.0 (Apache-2.0) menggambar di kanvas sehingga alamat/nilai/galat per sel tidak tersedia langsung bagi pembaca layar; Handsontable 19 proprietary. **Belum diuji langsung di perangkat**; penilaian ini dari metadata dan arsitektur. Keputusan: grid DOM tervirtualisasi buatan sendiri dengan peran ARIA `grid`.

Risiko keputusan: ketepatan fungsi menjadi tanggung jawab kita. Mitigasi: pembandingan independen dengan LibreOffice dan openpyxl/Python.
