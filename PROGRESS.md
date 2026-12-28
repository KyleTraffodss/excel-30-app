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
