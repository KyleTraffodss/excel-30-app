# PROGRESS • excel30-app

**Aturan kerja (28 Des 2026, permintaan pengguna):** maksimal 2 subagent; setiap perubahan sekecil apa pun wajib di-commit. Gelombang 1 dimulai dengan 6 subagent, empat dihentikan (kurikulum, spreadsheet, tutor, QA); yang lanjut: asesmen dan pengalaman.

## Checkpoint 0 — fondasi (28 Des 2026)
- Paket sumber diekstrak ke `/home/user/paket/Excel30` (hanya-baca), SHA256SUMS cocok, `python3 verifikasi.py` lulus. Batasnya: hanya integritas, struktur, dan hitungan bisnis; rumus tidak dijalankan, alasan karantina tidak diperiksa.
- Uji kelayakan mesin memakai 12 fixture `qa/kasus.json`: lihat `docs/keputusan-mesin.md`.
- Mesin sendiri di `src/inti/`; 20 tes unit lulus (`npx vitest run`), termasuk 12 fixture + jawaban keliru.
- Berikutnya: gelombang 1 (enam subagent) → fondasi UI, penilai, penyimpanan, hari 1–7.

## Keputusan: repo publik (28 Des 2026)
Repo https://github.com/KyleTraffodss/excel-30-app bersifat publik atas keputusan pengguna. `server/kunci/kunci_A–E.json` ikut terlihat, jadi kelima varian ini TIDAK rahasia. Gate "kunci ujian tidak bocor" hanya berlaku untuk antarmuka/build (`dist/`), bukan repo. Ujian resmi butuh varian dan kunci baru di luar repo.
