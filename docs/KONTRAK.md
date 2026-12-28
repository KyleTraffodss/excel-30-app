# Kontrak kerja bersama

Spesifikasi produk: `/home/user/paket/Excel30/MASTER.md` (hanya-baca). Baca dulu bagian yang menyangkut peranmu.
Integrator memegang `package.json`, lockfile, konfigurasi, `src/kontrak/`, `src/inti/{nilai,alamat,leksikal,pengurai,model,mesin,sesi,aksi,struktur}.ts`, `PROGRESS.md`, dan git.

## Arsitektur
- `src/inti/` mesin spreadsheet buatan sendiri tanpa DOM. `Sesi` = satu-satunya sumber kebenaran buku kerja; semua perubahan lewat `sesi.jalankan(aksi: Aksi)`. UI grid, demo, solusi, contoh keliru, dan penilai memakai jalur yang sama.
- Rumus disimpan kanonik (`,` pemisah, `.` desimal). Ketikan pengguna memakai `{lokal:true}` dan `sesi.regional`. Tampilkan rumus lewat `keLokal`.
- `bukuDari({Kios:{A1:'Barang',B2:8000,B7:'=SUM(B2:B6)',C1:{v:1,g:{tebal:true}}}}, {Kios:{lebar:{0:140}}})` membuat BukuJSON.
- Teks ID dengan nol depan: isi `{v:'0012'}` atau ketik `'0012`. Tanggal = nomor seri + `fmt`; pakai `serialDari(2026,1,31)`.
- `src/kontrak/*.ts` adalah tipe bersama. Butuh perubahan → tulis di laporan akhirmu, jangan ubah sendiri. Bug di berkas milik orang lain: perbaiki hanya jika kecil dan memblokirmu (bug nyata + tes), lalu laporkan; selain itu laporkan saja.

## Aturan
1. Edit hanya berkas milikmu. Jangan `npm install`, jangan git, jangan publikasi/unggah apa pun.
2. TypeScript strict tanpa `any` baru, tanpa `eval`/`Function`/`dangerouslySetInnerHTML`. Tidak ada CDN atau permintaan jaringan pihak ketiga saat runtime.
3. Bahasa antarmuka: Indonesia percakapan, ramah dewasa, kalimat pendek, tanpa menggurui. Istilah baru: padanan awam → letaknya → satu tindakan.
4. Klaim harus punya bukti. Yang tidak diuji ditulis "belum diuji". Excel asli tidak tersedia di lingkungan ini → BLOCKED. LibreOffice 24.2 (`soffice --headless`) dan openpyxl tersedia sebagai pembanding independen.
5. Kunci ujian hanya di `server/kunci/`; tidak boleh terimpor ke `src/` atau `public/`.
6. Berkas sementara di `/tmp/claude-0/s/776889534442/scratchpad/<peran>/`.
7. Orang lain bekerja di pohon yang sama secara bersamaan: `tsc`/tes bisa gagal karena berkas mereka. Saring galat ke berkasmu; jangan memperbaiki pekerjaan setengah jadi orang lain.
8. Laporan akhir ≤ 350 kata: apa yang jadi, perintah + hasil uji nyata, yang belum, permintaan ke integrator, risiko.
