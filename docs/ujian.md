# Ujian akhir dan penilaian

## Alur
- `src/ujian/templat.ts` membuat buku 8 lembar dari `produk.csv` + `transaksi.csv`. Peserta mengisi sel kuning di `Jawaban` dengan rumus yang menaut ke analisisnya.
- `src/ujian/acuan.ts` menghitung acuan langsung dari CSV. `src/ujian/penilai.ts` menilai pada salinan: satu kuantitas dikoreksi, satu dikosongkan, satu salinan dibuat berbeda (konflik), semua kuantitas nol, dan urutan produk dibalik.
- Mode `resmi` = dinilai server. Mode `mandiri` = dihitung di perangkat; tidak rahasia dan tidak final.
- Kebijakan tambahan (keputusan desain): seluruh baris dari ID yang berkonflik ditahan sebagai pengecualian.

## Keputusan
Lulus bila total ≥85, tiap bidang formula/pembersihan/lookup/ketahanan ≥70%, omzet dan laba benar setelah koreksi, dan semua butir sudah dinilai. Bila kelulusan masih mungkin tetapi ada butir manual kosong → `menunggu-tinjauan`. Bila nilai penuh dari peninjau pun tidak cukup → `belum-lulus`.

Butir manual: rekomendasi memo (6) dan label/visual (5). Untuk serahan XLSX, pivot (5) dan saringan (5) juga manual.

## Server
`node skrip/bangun-server.mjs && npm start` (bawaan `127.0.0.1:4173`). Variabel: `PORT`, `HOST`, `EXCEL30_DATA`, `EXCEL30_TOKEN_PENILAI` (≥16 karakter; tanpa ini tinjauan mati).

| API | Keterangan |
|---|---|
| `GET /api/sehat` | status, dan apakah tinjauan aktif |
| `POST /api/ujian/mulai` `{hindari?}` | membuat percobaan; varian berbeda dari `hindari` |
| `POST /api/ujian/simpan` `{percobaan,buku,memo}` | simpan sementara |
| `GET /api/ujian/percobaan/:id` | melanjutkan |
| `POST /api/ujian/kumpul` | menilai; kiriman ganda mengembalikan hasil pertama |
| `GET /api/ujian/tinjauan`, `POST /api/ujian/tinjau` | `Authorization: Bearer <token>` |

## Batas
- Kunci tidak dikirim lewat API atau dist, tetapi repo ini publik: varian A–E tidak rahasia.
- Nomor percobaan (UUID acak) adalah satu-satunya pengaman akses percobaan; belum ada akun.
- Penilaian berjalan di utas utama server. Uji beban: belum diuji. HTTPS: gunakan reverse proxy.
- PivotTable native di Excel asli: BLOCKED, tidak ada Excel di lingkungan ini.
