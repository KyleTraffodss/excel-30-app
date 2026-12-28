# PROGRESS • excel30-app

## Checkpoint 0 — fondasi (28 Des 2026)
- Paket sumber diekstrak ke `/home/user/paket/Excel30` (hanya-baca), SHA256SUMS cocok, `python3 verifikasi.py` lulus. Batasnya: hanya integritas, struktur, dan hitungan bisnis; rumus tidak dijalankan, alasan karantina tidak diperiksa.
- Uji kelayakan mesin memakai 12 fixture `qa/kasus.json`: lihat `docs/keputusan-mesin.md`.
- Mesin sendiri di `src/inti/`; 20 tes unit lulus (`npx vitest run`), termasuk 12 fixture + jawaban keliru.
- Berikutnya: gelombang 1 (enam subagent) → fondasi UI, penilai, penyimpanan, hari 1–7.
