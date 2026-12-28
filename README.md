# Excel 30 Hari

Website belajar Excel berbahasa Indonesia untuk pemula total: 30 hari, latihan langsung di lembar kerja, tanpa akun.

> **Status: dalam pengembangan, belum siap dipakai belajar.** Kemajuan, hasil uji, dan bug terbuka dicatat di [PROGRESS.md](PROGRESS.md).

| Bagian | Status |
|---|---|
| Mesin spreadsheet (rumus, tumpahan, tabel, undo) | Jalan, teruji otomatis |
| Penilai jawaban dengan umpan balik spesifik | Jalan, teruji otomatis |
| Penyimpanan lokal dan cadangan | Jalan, belum diuji di browser |
| Materi | Hari 1 dari 30 |
| Ujian akhir: penilai dan server | Jalan, teruji otomatis; halamannya belum ada |
| Tampilan kelas | Sedang dikerjakan |
| Tutor, ulasan, offline, impor/ekspor Excel | Belum ada |

## Menjalankan

Butuh Node.js 22 atau lebih baru.

```bash
git clone https://github.com/KyleTraffodss/excel-30-app
cd excel-30-app
npm ci
npm run dev
```

Buka alamat yang muncul di terminal. Selama tampilan masih dikerjakan, halaman bisa belum lengkap.

## Memeriksa

```bash
npm test            # semua tes unit dan fuzz
npm run typecheck   # pemeriksaan tipe
npm run lint
```

## Susunan folder

| Folder | Isi |
|---|---|
| `src/inti/` | Mesin spreadsheet, tanpa DOM |
| `src/penilai/` | Pemeriksa jawaban dan diagnosis kesalahan |
| `src/konten/` | Materi per hari dan peta 30 hari |
| `src/simpan/` | Penyimpanan di browser (IndexedDB) |
| `src/ui/` | Tampilan |
| `src/ujian/`, `server/` | Ujian akhir dan server penilaian opsional |
| `tests/` | Tes unit dan uji independen |
| `docs/` | [Kontrak kerja](docs/KONTRAK.md) dan [keputusan mesin](docs/keputusan-mesin.md) |

## Yang perlu diketahui

- **Data belajar** disimpan di browser perangkatmu, tidak dikirim ke mana pun.
- **Kunci ujian varian A–E terlihat di repo ini** (`server/kunci/`), jadi hanya cocok untuk latihan. Ujian resmi butuh soal dan kunci baru di luar repo.
- **Belum diuji di Microsoft Excel asli.** Lembar latihan di sini adalah simulasi.
- Proyek ini tidak berafiliasi dengan Microsoft dan tidak memberi sertifikasi resmi.
- Lisensi proyek belum ditentukan.
