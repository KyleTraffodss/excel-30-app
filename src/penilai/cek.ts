/** Pelaksana setiap jenis `Cek`. Murni: semua percobaan perubahan berjalan pada salinan. */
import { alamat, didalam, hurufKolom, indeksKolom, namaArea, pecahLembar, uraiArea, wajibArea, type Area } from '@/inti/alamat';
import { bandingUrut } from '@/inti/fungsi/dasar';
import { apakahFormatTanggal } from '@/inti/format';
import type { Regional } from '@/inti/leksikal';
import { bacaMasukan } from '@/inti/masukan';
import { barisDari, kolomDari, kunciSel, type LembarKerja } from '@/inti/mesin';
import type { Gaya, Grafik } from '@/inti/model';
import type { Nilai } from '@/inti/nilai';
import type { Sesi } from '@/inti/sesi';
import { nilaiLolosValidasi, validasiDi } from '@/inti/validasi';
import type { Acuan, Cek, KodeKeliru, Tugas } from '@/kontrak/konten';
import { areaHarap, bacaArea, bentang, daftar, jangkauan, jenisIsi, katakan, keAcuan, polaRumus, rapatkan, rumusDi, sama, sebut, selDi, tempat, tercakup, titik, ubahSalinan, type Tempat, type Utama } from './alat';
import { diagnosaNilai, telusuriPerubahan } from './diagnosis';
import { hasilPivot, segar, semuaPivot } from './pivot';
import { tersorot } from './sorot';

/** Lebar kolom yang dianggap berlaku bila belum pernah diatur (piksel, bawaan Excel). */
export const LEBAR_BAWAAN = 64;
export interface Ktx {
  tugas: Tugas; varian: number | undefined; utama: Utama; r: Regional;
  /** keadaan awal tugas */ awal: Sesi; /** milik pelajar, hanya dibaca */ s: Sesi;
  /** hasil solusi; null bila solusi tidak bisa dijalankan */ acuan: Sesi | null; alternatif: Sesi[];
  /** salinan acuan setelah mutasi, dipakai ulang */ acuanUbah: Map<string, Sesi>;
}
export interface Penjelasan { kode: KodeKeliru; pesan: string; bukti?: string | undefined }
export interface Amatan { status: 'benar' | 'salah' | 'belumDinilai'; /** sidik perilaku untuk dicocokkan dengan contoh keliru */ sidik: string; pesan: string; jelas?: () => Penjelasan; /** nilai belum tentu salah, hanya caranya */ cara?: boolean }
type P = { b: number; k: number };
const benar = (pesan: string, sidik: unknown = ''): Amatan => ({ status: 'benar', sidik: JSON.stringify(sidik), pesan });
const salah = (sidik: unknown, jelas: () => Penjelasan, cara = false): Amatan => ({ status: 'salah', sidik: JSON.stringify(sidik), pesan: '', jelas, ...(cara ? { cara } : {}) });
const tetapkan = (kode: KodeKeliru, pesan: string, bukti?: string) => (): Penjelasan => ({ kode, pesan, bukti });
const tidakAdaLembar = (di: string): Amatan => salah('tanpa-lembar', tetapkan('lain', `Lembar “${pecahLembar(di).lembar ?? ''}” tidak ditemukan. Periksa nama lembar di bagian bawah, lalu samakan ejaannya.`));
const tanpaAcuan = (): Amatan => ({ status: 'belumDinilai', sidik: 'tanpa-acuan', pesan: 'Bagian ini belum bisa dinilai karena jawaban acuannya tidak tersedia. Pekerjaanmu tetap tersimpan.' });
const sebutArea = (lembar: string, area: string): string => `${/^[A-Za-z_][\w.]*$/.test(lembar) && !uraiArea(lembar) ? lembar : `'${lembar.replace(/'/g, "''")}'`}!${area}`;

const pakaiHarap = (c: { harap?: unknown }, k: Ktx): boolean => k.varian === undefined && c.harap !== undefined;
export function acuanSetelah(k: Ktx, ubah: Record<string, string | number | boolean | null>, segarkan: boolean): Sesi | null {
  if (!k.acuan) return null; const n = JSON.stringify([ubah, segarkan]); let x = k.acuanUbah.get(n); if (!x) k.acuanUbah.set(n, (x = ubahSalinan(k.acuan, ubah, k.utama, segarkan))); return x;
}
const tepat = (x: Acuan): Acuan => (typeof x === 'number' ? Number(x.toPrecision(10)) : x);
/** Bandingkan area pelajar dengan harapan, termasuk ukuran hasil tumpahan. */
function cocokkan(sAcuan: Sesi | null, t: Tempat, di: string, harap: Acuan | Acuan[] | Acuan[][] | undefined, k: Ktx, o: { toleransi?: number | undefined; longgar?: boolean | undefined }): { a: Area; h: Acuan[][]; salah: P[]; lebih: P[]; isi: Acuan[][] } | null {
  let a = areaHarap(t.a, harap); const ta = sAcuan && tempat(sAcuan, di, k.utama);
  if (harap === undefined) { if (!ta) return null; const x = ta.l.areaTumpah.get(kunciSel(ta.a.b1, ta.a.k1)); a = ta.a; if (x) a = { ...a, b2: Math.max(a.b2, x.b2), k2: Math.max(a.k2, x.k2) }; }
  const h = harap === undefined ? bacaArea(ta!.l, a) : bentang(harap, a);
  const buruk = titik(a).filter((p) => !sama(t.l.nilai(p.b, p.k), h[p.b - a.b1]![p.k - a.k1]!, o));
  const lebih: P[] = [];
  for (const [j, x] of t.l.areaTumpah) if (didalam(a, barisDari(j), kolomDari(j))) for (const p of titik(x)) if (!didalam(a, p.b, p.k) && !(ta && ta.l.nilai(p.b, p.k) !== null)) lebih.push(p);
  return { a, h, salah: buruk, lebih, isi: bacaArea(t.l, a) };
}

export function jalankanCek(c: Cek, k: Ktx, ke: number): Amatan {
  const { s } = k;
  switch (c.c) {
    case 'nilai': {
      const t = tempat(s, c.di, k.utama); if (!t) return tidakAdaLembar(c.di);
      const h = cocokkan(k.acuan, t, c.di, pakaiHarap(c, k) || !k.acuan ? c.harap : undefined, k, c); if (!h) return tanpaAcuan();
      const sidik = [h.isi.map((r) => r.map(tepat)), titik(h.a).map((p) => jenisIsi(t.l, p.b, p.k)), h.lebih.length];
      return h.salah.length || h.lebih.length ? salah(sidik, () => diagnosaNilai(k, { s, acuan: k.acuan, l: t.l, a: h.a, h: h.h, salah: h.salah, lebih: h.lebih })) : benar(`Nilai di \`${namaArea(h.a)}\` sudah benar.`, sidik);
    }
    case 'mutasi': {
      const u = ubahSalinan(s, c.ubah, k.utama, c.segarkan), ac = acuanSetelah(k, c.ubah, c.segarkan ?? false), t = tempat(u, c.di, k.utama); if (!t) return tidakAdaLembar(c.di);
      const satu = ac ? cocokkan(ac, t, c.di, undefined, k, c) : null, dua = pakaiHarap(c, k) ? cocokkan(ac, t, c.di, c.harap, k, c) : null; const h = satu?.salah.length || satu?.lebih.length ? satu : dua ?? satu; if (!h) return tanpaAcuan();
      const sidik = [h.isi.map((r) => r.map(tepat)), h.lebih.length];
      return h.salah.length || h.lebih.length ? salah(sidik, () => diagnosaNilai(k, { s: u, acuan: ac, l: t.l, a: h.a, h: h.h, salah: h.salah, lebih: h.lebih, ubah: c.ubah, sebelum: tempat(s, c.di, k.utama)!.l })) : benar(`Hasil ikut berubah dengan benar saat ${daftar(Object.keys(c.ubah))} diganti.`, sidik);
    }
    case 'rumus': return cekRumus(c, k);
    case 'tetap': {
      const t = tempat(s, c.di, k.utama), t0 = tempat(k.awal, c.di, k.utama); if (!t || !t0) return tidakAdaLembar(c.di);
      const a = { ...t.a, b2: Math.max(t.a.b2, t0.a.b2), k2: Math.max(t.a.k2, t0.a.k2) }; const beda = titik(a).filter((p) => !isiSama(t0.l, t.l, p.b, p.k));
      return beda.length ? salah(beda.map((p) => [alamat(p.b, p.k), keAcuan(t.l.nilai(p.b, p.k))]), () => telusuriPerubahan(k, t0.l, t.l, beda)) : benar(`Isi \`${namaArea(t0.a)}\` tetap utuh.`);
    }
    case 'kosong': {
      const t = tempat(s, c.di, k.utama); if (!t) return tidakAdaLembar(c.di); const isi = titik(t.a).filter((p) => t.l.nilai(p.b, p.k) !== null || selDi(t.l, p.b, p.k)?.f !== undefined);
      if (!isi.length) return benar(`\`${namaArea(t.a)}\` kosong seperti seharusnya.`);
      return salah(isi.map((p) => [alamat(p.b, p.k), keAcuan(t.l.nilai(p.b, p.k))]), () => {
        const p = isi[0]!, v = t.l.nilai(p.b, p.k), n = alamat(p.b, p.k);
        return { kode: v === 0 || v === '' ? 'kosong-vs-nol' : 'data-berubah', bukti: sebut(t.l, p), pesan: v === 0 ? `\`${n}\` berisi angka 0. Nol berarti “sudah dicatat, nilainya nol”, sedangkan di sini harus benar-benar kosong. Pilih selnya lalu tekan Delete.` : v === '' ? `\`${n}\` terlihat kosong, tetapi masih ada isinya. Pilih selnya lalu tekan Delete.` : `${daftar(rapatkan(isi))} seharusnya kosong, tetapi masih ada isinya. Pilih sel itu lalu tekan Delete.` };
      });
    }
    case 'pilihan': {
      const area = namaArea(wajibArea(pecahLembar(c.di).alamat)), l = tempat(s, c.di, k.utama)?.l, kini = s.pilihan;
      if (kini.area === area && (!l || kini.lembar === l.nama)) return benar(`\`${area}\` sudah terpilih.`);
      return salah([kini.lembar, kini.area], () => jelaskanPilihan(k, area, kini.area, l && kini.lembar !== l.nama ? l.nama : null, sebutArea(kini.lembar, kini.area)));
    }
    case 'tampilan': return cekTampilan(c, k);
    case 'lebar': {
      const p = pecahLembar(c.kolom), l = tempat(s, `${p.lembar ? `${p.lembar}!` : ''}A1`, k.utama)?.l; if (!l) return tidakAdaLembar(c.kolom); const [x, y] = p.alamat.split(':'); const buruk: [string, 'sempit' | 'lebar'][] = [];
      for (let i = indeksKolom(x!); i <= indeksKolom(y ?? x!); i++) { const w = l.meta.lebar[i] ?? LEBAR_BAWAAN; if (c.minPx !== undefined && w < c.minPx) buruk.push([hurufKolom(i), 'sempit']); else if (c.maksPx !== undefined && w > c.maksPx) buruk.push([hurufKolom(i), 'lebar']); }
      if (!buruk.length) return benar('Lebar kolom sudah pas.'); const [h, m] = buruk[0]!;
      return salah(buruk, tetapkan('format-salah', m === 'sempit' ? `Kolom ${h} masih terlalu sempit untuk isinya. Tarik garis di sisi kanan kepala kolom ${h} ke kanan.` : `Kolom ${h} terlalu lebar sehingga kolom lain terdorong. Tarik garis di sisi kanan kepala kolom ${h} ke kiri.`, sebut(l, { b: 0, k: indeksKolom(h) })));
    }
    case 'jejak': { const ada = new Set(s.jejak.map((a) => a.t)); const kurang = c.aksi.filter((a) => !ada.has(a)); return kurang.length ? salah(kurang, tetapkan('belum-diisi', c.pesan)) : benar('Langkah yang diminta sudah dilakukan.'); }
    case 'lembar': {
      const ada = (n: string): boolean => !!s.mesin.cariLembar(n); const kurang = c.ada.filter((n) => !ada(n)), sisa = (c.tidakAda ?? []).filter(ada), nama = s.mesin.lembar.map((l) => l.nama);
      if (kurang.length) return salah([nama, 'kurang'], () => { const rapat = (n: string): string => n.toLowerCase().replace(/\s+/g, ''); const mirip = nama.find((n) => rapat(n) === rapat(kurang[0]!)); return { kode: 'lain', pesan: mirip ? `Lembarmu bernama “${mirip}”, sedikit berbeda dari “${kurang[0]}”. Klik dua kali tab lembar itu, lalu samakan ejaan dan spasinya.` : `Lembar “${kurang[0]}” belum ada. Yang ada sekarang: ${nama.map((n) => `“${n}”`).join(', ')}. Lihat deretan tab di bawah lembar.` }; });
      if (sisa.length) return salah([nama, 'sisa'], tetapkan('lain', `Lembar “${sisa[0]}” masih ada, padahal seharusnya sudah tidak dipakai atau berganti nama.`));
      if (c.aktif && s.lembar.nama.toLowerCase() !== c.aktif.toLowerCase()) return salah([s.lembar.nama], tetapkan('sel-salah', `Kamu sedang berada di lembar “${s.lembar.nama}”. Buka lembar “${c.aktif}” dengan mengetuk tabnya di bawah.`));
      return benar('Susunan lembar sudah sesuai.');
    }
    case 'urut': return cekUrut(c, k);
    case 'filter': return cekFilter(c, k);
    case 'tabel': {
      const t = tempat(s, c.meliputi, k.utama); if (!t) return tidakAdaLembar(c.meliputi);
      const ya = t.l.meta.tabel.find((x) => { const r = wajibArea(x.area); return r.b1 === t.a.b1 && didalam(r, t.a.b1, t.a.k1) && didalam(r, t.a.b2, t.a.k2); });
      if (!ya) {
        const x = t.l.meta.tabel.find((y) => { const r = wajibArea(y.area); return r.b1 <= t.a.b2 && r.b2 >= t.a.b1 && r.k1 <= t.a.k2 && r.k2 >= t.a.k1; });
        if (!x) return salah([null], tetapkan('belum-diisi', 'Data ini belum menjadi Tabel. Ketuk salah satu sel datanya, lalu pakai perintah Tabel.', sebut(t.l, t.a)));
        return salah([x.area], () => { const r = wajibArea(x.area), luar = titik(t.a).filter((p) => !didalam(r, p.b, p.k)); return { kode: luar.length ? 'rentang-kurang' : 'rentang-lebih', bukti: sebut(t.l, r), pesan: luar.length ? `Tabelmu baru mencakup \`${x.area}\`. ${daftar(rapatkan(luar))} masih di luar. Batalkan, lalu pilih seluruh data beserta judulnya.` : `Tabelmu mencakup \`${x.area}\`, sehingga baris judulnya tidak tepat. Batalkan, lalu mulai pilihan dari baris judul kolom.` }; });
      }
      if (c.nama && ya.nama.toLowerCase() !== c.nama.toLowerCase()) return salah([ya.area, ya.nama], tetapkan('lain', `Tabelnya sudah mencakup data, tetapi namanya “${ya.nama}”. Ganti menjadi “${c.nama}” agar rumus lain bisa memanggilnya.`, sebut(t.l, wajibArea(ya.area))));
      return benar(`Tabel ${ya.nama} sudah mencakup semua data.`);
    }
    case 'validasi': return cekValidasi(c, k);
    case 'sorot': return cekSorot(c, k);
    case 'pivot': return cekPivot(c, k);
    case 'grafik': return cekGrafik(c, k);
    case 'slicer': return cekSlicer(c, k);
    case 'manual': return { status: 'belumDinilai', sidik: `manual${ke}`, pesan: `Bagian ini belum dinilai otomatis. Cocokkan sendiri dengan rubrik: ${c.rubrik}` };
  }
}
export function isiSama(a: LembarKerja, z: LembarKerja, b: number, k: number): boolean { const x = selDi(a, b, k), y = selDi(z, b, k); if (x?.f !== undefined || y?.f !== undefined) return x?.f === y?.f; return sama(z.nilai(b, k), keAcuan(a.nilai(b, k)), { toleransi: 0 }); }

function jelaskanPilihan(k: Ktx, mau: string, kini: string, lembar: string | null, bukti: string): Penjelasan {
  if (lembar) return { kode: 'sel-salah', bukti, pesan: `Kamu masih di lembar lain. Buka lembar “${lembar}” dahulu, lalu pilih selnya di sana.` };
  const m = uraiArea(mau)!, a = uraiArea(kini)!, l = k.s.mesin.cariLembar(k.s.pilihan.lembar)!; const v = l.nilai(a.b1, a.k1), isi = v === null ? '' : ` yang berisi ${katakan(v, selDi(l, a.b1, a.k1)?.g?.fmt, k.r)}`;
  if (m.b1 === m.b2 && m.k1 === m.k2 && a.b1 === a.b2 && a.k1 === a.k2) {
    const db = m.b1 - a.b1, dk = m.k1 - a.k1; const arah = [db ? `${Math.abs(db)} baris ke ${db > 0 ? 'bawah' : 'atas'}` : '', dk ? `${Math.abs(dk)} kolom ke ${dk > 0 ? 'kanan' : 'kiri'}` : ''].filter(Boolean).join(' dan ');
    return { kode: 'sel-salah', bukti, pesan: `Kamu memilih \`${kini}\`${isi}. ${dk === 0 && db > 0 && typeof v === 'string' ? 'Baris itu menyimpan judul kolom. ' : ''}Tujuannya ada ${arah}.` };
  }
  const luar = titik({ ...m, b2: Math.min(m.b2, m.b1 + 500), k2: Math.min(m.k2, m.k1 + 50) }).filter((p) => !didalam(a, p.b, p.k)); const kode: KodeKeliru = !luar.length ? 'rentang-lebih' : didalam(m, a.b1, a.k1) ? 'rentang-kurang' : 'sel-salah';
  return { kode, bukti, pesan: kode === 'rentang-kurang' ? `Pilihanmu \`${kini}\` belum mencakup semuanya. Tarik lagi dari sel pertama sampai sel terakhir yang diminta.` : kode === 'rentang-lebih' ? `Pilihanmu \`${kini}\` terlalu luas. Mulai lagi dan berhenti tepat di batas yang diminta.` : `Pilihanmu \`${kini}\` belum di tempat yang diminta. Baca lagi huruf kolom dan nomor barisnya, lalu pilih ulang.` };
}

function cekRumus(c: Extract<Cek, { c: 'rumus' }>, k: Ktx): Amatan {
  const { s } = k, t = tempat(s, c.di, k.utama); if (!t) return tidakAdaLembar(c.di); const p = titik(t.a), jenis = p.map((x) => jenisIsi(t.l, x.b, x.k)); const kosong = p.filter((_, i) => jenis[i] === 'kosong'), tempel = p.filter((_, i) => jenis[i] === 'tetap');
  if (kosong.length) return salah([jenis], () => { const ta = k.acuan && tempat(k.acuan, c.di, k.utama); return diagnosaNilai(k, { s, acuan: k.acuan, l: t.l, a: t.a, h: bacaArea(ta ? ta.l : t.l, t.a), salah: kosong, lebih: [] }); });
  if (tempel.length) return salah([jenis], () => { const q = tempel[0]!, n = alamat(q.b, q.k), v = t.l.nilai(q.b, q.k); return typeof v === 'string' && /^\s*'?[A-Z]+\(|^\s+=/.test(v) ? { kode: 'tipe-teks', bukti: sebut(t.l, q), pesan: `Isi \`${n}\` terbaca sebagai teks “${v}”. Rumus harus diawali tanda \`=\` sebagai huruf paling pertama.` } : { kode: 'nilai-tempel', bukti: sebut(t.l, q), pesan: `${daftar(rapatkan(tempel))} berisi hasil yang diketik langsung (${katakan(v, selDi(t.l, q.b, q.k)?.g?.fmt, k.r)}). Kalau datanya berubah, isi itu tidak ikut berubah. Awali dengan \`=\` lalu tunjuk sel sumbernya.` }; });
  const bantuan = (l: LembarKerja, b: number, x: number): boolean => { const l0 = k.awal.mesin.cariLembar(l.nama); return !l0 || selDi(l0, b, x)?.f === undefined; };
  const jk = p.map((x) => jangkauan(s, t.l, x.b, x.k, bantuan));
  const kurangRujuk = (c.rujuk ?? []).flatMap((r) => { const x = tempat(s, r, k.utama); return x ? titik(x.a).filter((q) => !jk.some((j) => tercakup(x.l, q.b, q.k, j.rujuk))).map((q) => ({ ...q, l: x.l })) : []; });
  if (kurangRujuk.length) return salah([jenis, 'rujuk', kurangRujuk.map((q) => alamat(q.b, q.k))], () => ({ kode: 'referensi-salah', bukti: sebut(kurangRujuk[0]!.l, kurangRujuk[0]!), pesan: c.pesan ?? `Rumusmu belum membaca ${daftar(rapatkan(kurangRujuk))}. Klik rumusnya, lalu periksa sel mana saja yang ikut tersorot.` }));
  if (c.seragam && p.length > 1) {
    const r = p.map((x) => rumusDi(t.l, x.b, x.k)!); const tumpah = r.every((x) => x.b === r[0]!.b && x.k === r[0]!.k), pola = r.map((x) => polaRumus(x.f, x.b, x.k)); const beda = tumpah ? -1 : pola.findIndex((x) => x !== pola[0]);
    if (beda >= 0) return salah([jenis, 'seragam', beda], () => ({ kode: 'referensi-salah', bukti: sebut(t.l, p[beda]!), pesan: c.pesan ?? `Pola rumus di \`${alamat(p[beda]!.b, p[beda]!.k)}\` berbeda dari \`${alamat(p[0]!.b, p[0]!.k)}\`. Perbaiki rumus pertama, lalu salin ke sel lainnya supaya semuanya memakai cara yang sama.` }));
  }
  const pakai = (x: string): boolean => jk.some((j) => j.fungsi.has(x.toUpperCase())); const larang = (c.larang ?? []).filter(pakai);
  if (larang.length) return salah([jenis, 'larang', larang], tetapkan('fungsi-salah', c.pesan ?? `Rumusmu memakai \`${larang[0]}\`, padahal latihan ini justru meminta cara tanpa fungsi itu.`, sebut(t.l, t.a)), true);
  const kurang = (c.fungsi ?? []).filter((g) => !g.some(pakai));
  if (kurang.length) return salah([jenis, 'fungsi', kurang], tetapkan('fungsi-diminta', c.pesan ?? `Kali ini kita berlatih memakai ${kurang[0]!.map((f) => `\`${f}\``).join(' atau ')}. Coba tulis ulang di \`${alamat(t.a.b1, t.a.k1)}\` dengan fungsi itu.`, sebut(t.l, t.a)), true);
  return benar(`\`${namaArea(t.a)}\` memakai rumus yang sesuai.`, [jenis]);
}

const JENIS_FMT: Record<string, (f: string) => boolean> = {
  rupiah: (f) => /rp/i.test(f) && /[#0]/.test(f), persen: (f) => /%/.test(f), tanggal: (f) => apakahFormatTanggal(f), teks: (f) => f === '@',
  ribuan: (f) => /#,##0/.test(f) && !/%/.test(f), desimal2: (f) => /0\.00(?!0)/.test(f) && !/%/.test(f),
};
const NAMA_FMT: Record<string, string> = { rupiah: 'Rupiah', persen: 'persen', tanggal: 'tanggal', teks: 'teks', ribuan: 'angka dengan pemisah ribuan', desimal2: 'angka dengan dua desimal' };
const NAMA_GAYA: Record<string, string> = { tebal: 'cetak tebal', miring: 'cetak miring', garisBawah: 'garis bawah', rata: 'perataan', rataV: 'perataan atas-bawah', warna: 'warna huruf', latar: 'warna latar', batas: 'garis batas', bungkus: 'lipat teks', ukuran: 'ukuran huruf', fmt: 'format angka' };
/** Daftar gaya yang belum cocok. `warna`/`latar` bernilai `*` menerima warna apa pun. */
export function gayaBeda(g: Gaya | undefined, h: Partial<Gaya>): (keyof Gaya)[] {
  return (Object.entries(h) as [keyof Gaya, unknown][]).filter(([n, v]) => { const x = g?.[n]; if (!v) return !!x; if (n === 'batas') return Object.entries(v as object).some(([s, y]) => !!y !== !!(x as Record<string, boolean> | undefined)?.[s]); if (n === 'warna' || n === 'latar') return v === '*' ? !x : String(x ?? '').toLowerCase() !== String(v).toLowerCase(); return x !== v; }).map(([n]) => n);
}
function cekTampilan(c: Extract<Cek, { c: 'tampilan' }>, k: Ktx): Amatan {
  const t = tempat(k.s, c.di, k.utama); if (!t) return tidakAdaLembar(c.di); const p = titik(t.a);
  if (c.angka) {
    const l0 = tempat(k.awal, c.di, k.utama)?.l; const teks = c.angka === 'teks' ? undefined : p.find((x) => { const v = t.l.nilai(x.b, x.k); return typeof v === 'string' && v.trim() !== '' && (typeof l0?.nilai(x.b, x.k) === 'number' || /^\s*(rp\.?\s*)?-?[\d.,]+\s*%?\s*$/i.test(v)); });
    if (teks) return salah(['teks', alamat(teks.b, teks.k), t.l.nilai(teks.b, teks.k)], () => ({ kode: 'format-sebagai-teks', bukti: sebut(t.l, teks), pesan: `\`${alamat(teks.b, teks.k)}\` berisi teks ${katakan(t.l.nilai(teks.b, teks.k))}, jadi tidak bisa dihitung. Ketik angkanya saja, lalu biarkan format yang menampilkan ${c.angka === 'persen' ? 'tanda %' : c.angka === 'rupiah' ? 'Rp' : 'bentuknya'}.` }));
    const uji = JENIS_FMT[c.angka]!; const buruk = p.filter((x) => !uji(selDi(t.l, x.b, x.k)?.g?.fmt ?? ''));
    if (buruk.length) return salah(['fmt', p.map((x) => selDi(t.l, x.b, x.k)?.g?.fmt ?? '')], () => ({ kode: 'format-salah', bukti: sebut(t.l, buruk[0]!), pesan: `${daftar(rapatkan(buruk))} belum memakai format ${NAMA_FMT[c.angka!]}. Pilih selnya, lalu ganti formatnya. Nilainya tidak perlu diketik ulang.` }));
  }
  const buruk = c.gaya ? p.map((x) => ({ x, g: gayaBeda(selDi(t.l, x.b, x.k)?.g, c.gaya!) })).filter((x) => x.g.length) : [];
  if (buruk.length) return salah(['gaya', buruk.map((x) => [alamat(x.x.b, x.x.k), x.g])], () => { const n = buruk[0]!.g[0]!, mau = c.gaya![n]; return { kode: 'format-salah', bukti: sebut(t.l, buruk[0]!.x), pesan: `${daftar(rapatkan(buruk.map((x) => x.x)))} ${mau ? 'belum memakai' : 'masih memakai'} ${NAMA_GAYA[n]}${n === 'rata' && typeof mau === 'string' ? ` ${mau}` : ''} yang ${mau ? 'diminta' : 'seharusnya dilepas'}. Pilih selnya, lalu atur lewat tombol format.` }; });
  return benar(`Tampilan \`${namaArea(t.a)}\` sudah sesuai.`);
}

function cekUrut(c: Extract<Cek, { c: 'urut' }>, k: Ktx): Amatan {
  const t = tempat(k.s, c.di, k.utama), t0 = tempat(k.awal, c.di, k.utama); if (!t || !t0) return tidakAdaLembar(c.di); const a = t0.a;
  const baris = (l: LembarKerja): Nilai[][] => Array.from({ length: a.b2 - a.b1 + 1 }, (_, i) => Array.from({ length: a.k2 - a.k1 + 1 }, (_, j) => l.nilai(a.b1 + i, a.k1 + j)));
  const kol = c.kunci.map((x) => ({ i: indeksKolom(x.kolom) - a.k1, arah: x.arah === 'naik' ? 1 : -1, n: x }));
  const rusak = (r: Nilai[][]): number => { for (let i = 1; i < r.length; i++) for (const x of kol) { const d = bandingUrut(r[i - 1]![x.i]!, r[i]![x.i]!, x.arah); if (d > 0) return i; if (d < 0) break; } return -1; };
  const asal = baris(t0.l), kini = baris(t.l), ta = k.acuan && tempat(k.acuan, c.di, k.utama); const kepala = ta ? rusak(baris(ta.l)) >= 0 : kol.some((x) => typeof asal[0]![x.i] === 'string' && typeof asal[1]?.[x.i] === 'number');
  const kunci = (r: Nilai[]): string => JSON.stringify(r.map((v) => tepat(keAcuan(v)))); const mulai = kepala ? 1 : 0, sidik = kini.map(kunci);
  if (kepala && kunci(kini[0]!) !== kunci(asal[0]!)) return salah(sidik, () => { const di = kini.findIndex((r) => kunci(r) === kunci(asal[0]!)), b = a.b1 + Math.max(di, 0); return { kode: 'judul-tertimpa', bukti: sebut(t.l, { ...a, b1: b, b2: b }), pesan: di > 0 ? `Baris judul ikut terurut dan sekarang ada di baris ${b + 1}. Batalkan, lalu urutkan lagi dengan pilihan “data punya judul”.` : 'Baris judul berubah. Batalkan, lalu urutkan datanya saja.' }; });
  const sisa = new Map<string, number>(); asal.slice(mulai).forEach((r) => sisa.set(kunci(r), (sisa.get(kunci(r)) ?? 0) + 1));
  for (let i = mulai; i < kini.length; i++) {
    const r = kini[i]!, n = kunci(r), x = sisa.get(n) ?? 0; if (x) { sisa.set(n, x - 1); continue; }
    return salah(sidik, () => { const b = a.b1 + i, cocok = (q: Nilai[], j: number): boolean => q[j] !== null && sama(r[j]!, keAcuan(q[j]!)); const mirip = asal.slice(mulai).find((q) => q.some((_, j) => cocok(q, j))); const j0 = mirip ? mirip.findIndex((_, j) => cocok(mirip, j)) : 0, j = mirip ? r.findIndex((v, q) => !sama(v, keAcuan(mirip[q]!))) : 0; return { kode: 'baris-terpisah', bukti: sebut(t.l, { b1: b, b2: b, k1: a.k1, k2: a.k2 }), pesan: mirip ? `Di baris ${b + 1}, ${katakan(r[j0]!, undefined, k.r)} sekarang berpasangan dengan ${katakan(r[j]!, undefined, k.r)}. Di data awal pasangannya lain. Batalkan, lalu pilih semua kolom sebelum mengurutkan.` : `Isi baris ${b + 1} tidak ada di data awal. Batalkan perubahan terakhir, lalu urutkan tanpa mengetik ulang.` }; });
  }
  const i = rusak(kini.slice(mulai)); if (i >= 0) return salah(sidik, () => { const atas = kini[mulai + i - 1]!, bawah = kini[mulai + i]!, b = a.b1 + mulai + i, x = kol.find((q) => bandingUrut(atas[q.i]!, bawah[q.i]!, q.arah) > 0) ?? kol[0]!; return { kode: 'urutan', bukti: sebut(t.l, { b, k: a.k1 + x.i }), pesan: `Pasangan datanya utuh, tetapi urutannya belum tepat. Di kolom ${x.n.kolom}, ${katakan(atas[x.i]!, undefined, k.r)} (baris ${b}) muncul sebelum ${katakan(bawah[x.i]!, undefined, k.r)} (baris ${b + 1}). Periksa kolom kunci dan arah urutannya.` }; });
  return benar('Urutan sudah tepat dan pasangan data tiap baris tetap utuh.');
}

function cekFilter(c: Extract<Cek, { c: 'filter' }>, k: Ktx): Amatan {
  const lihat = (s: Sesi): LembarKerja => { const u = tempat(s, 'A1', k.utama)!.l; return u.meta.filter ? u : s.mesin.lembar.find((l) => l.meta.filter) ?? u; }; const l = lihat(k.s), f = l.meta.filter, aktif = !!f && Object.keys(f.syarat).length > 0;
  const la = k.acuan ? lihat(k.acuan) : null; const terlihatDi = (x: LembarKerja, a: Area): number[] => titik({ ...a, b1: a.b1 + 1, k2: a.k1 }).map((p) => p.b).filter((b) => !x.meta.barisSembunyi.includes(b)).map((b) => b + 1);
  if (c.terlihat === null) return aktif ? salah([f!.syarat], () => ({ kode: 'filter-tersisa', bukti: sebut(l, wajibArea(f!.area)), pesan: `Masih ada saringan di kolom ${Object.keys(f!.syarat).join(', ')}, sehingga ${l.meta.barisSembunyi.length} baris tersembunyi. Hapus saringannya supaya semua data terlihat lagi.` })) : benar('Tidak ada saringan yang tertinggal.');
  if (!f || !aktif) return salah(['tanpa'], tetapkan('belum-diisi', f ? 'Tombol saringan sudah ada, tetapi belum ada syarat yang dipilih. Buka panah di judul kolom, lalu pilih syaratnya.' : 'Data belum disaring. Ketuk salah satu sel data, nyalakan Filter, lalu pilih syarat dari panah di judul kolom.'));
  const area = wajibArea(la?.meta.filter ? la.meta.filter.area : f.area); const mau = new Set(k.varian !== undefined && la ? terlihatDi(la, area) : c.terlihat); mau.delete(area.b1 + 1);
  const kini = terlihatDi(l, area), lebih = kini.filter((b) => !mau.has(b)), kurang = [...mau].filter((b) => !kini.includes(b));
  if (!lebih.length && !kurang.length) return benar('Baris yang tampil sudah tepat.');
  return salah([kini], () => { const b = lebih[0] ?? kurang[0]!, n = Object.keys(f.syarat).map((h) => `${h}${b} berisi ${katakan(l.nilai(b - 1, indeksKolom(h)), undefined, k.r)}`).join(', '); return { kode: lebih.length ? 'syarat-kurang' : 'syarat-salah', bukti: sebut(l, { b1: b - 1, b2: b - 1, k1: area.k1, k2: area.k2 }), pesan: lebih.length ? `Baris ${b} masih tampil (${n}). Apakah baris itu memenuhi semua syarat yang diminta?` : `Baris ${b} ikut tersembunyi (${n}), padahal seharusnya tampil. Longgarkan atau perbaiki syaratnya.` }; });
}

function cekValidasi(c: Extract<Cek, { c: 'validasi' }>, k: Ktx): Amatan {
  const t = tempat(k.s, c.di, k.utama); if (!t) return tidakAdaLembar(c.di); const ta = k.varian !== undefined && k.acuan ? tempat(k.acuan, c.di, k.utama) : null; const p = titik(t.a).slice(0, 400);
  const lolos = (s: Sesi, l: LembarKerja, q: P, x: string | number): boolean => { const v = validasiDi(l, q.b, q.k); if (!v || (v.gayaGalat ?? 'tolak') !== 'tolak') return true; return nilaiLolosValidasi(s.mesin, l, q.b, q.k, v, typeof x === 'number' ? x : bacaMasukan(x, s.regional, selDi(l, q.b, q.k)?.g?.fmt).v ?? null); };
  const tanpa = p.filter((q) => !validasiDi(t.l, q.b, q.k)); if (tanpa.length) return salah(['tanpa', tanpa.length], () => ({ kode: tanpa.length === p.length ? 'belum-diisi' : 'rentang-kurang', bukti: sebut(t.l, tanpa[0]!), pesan: tanpa.length === p.length ? `\`${namaArea(t.a)}\` belum punya aturan isian. Pilih area itu, lalu buka Validasi Data.` : `Aturannya belum mencakup ${daftar(rapatkan(tanpa))}. Pilih seluruh area dulu sebelum memasang aturan.` }));
  const hasil: { x: string | number; mau: boolean; dapat: boolean; q: P }[] = [];
  for (const [arr, mau] of [[c.terima, true], [c.tolak, false]] as const) for (const x of arr) for (const q of [p[0]!, p.at(-1)!]) hasil.push({ x, mau: ta ? lolos(k.acuan!, ta.l, q, x) : mau, dapat: lolos(k.s, t.l, q, x), q });
  const buruk = hasil.find((h) => h.mau !== h.dapat), v0 = validasiDi(t.l, p[0]!.b, p[0]!.k)!, sidik = hasil.map((h) => h.dapat);
  if (buruk) return salah(sidik, () => { const longgar = (v0.gayaGalat ?? 'tolak') !== 'tolak', x = katakan(buruk.x, undefined, k.r); return { kode: buruk.mau ? 'syarat-salah' : 'aturan-kurang', bukti: sebut(t.l, buruk.q), pesan: buruk.mau ? `Kami mencoba mengisi ${x} di salinan. Aturanmu menolaknya, padahal isian itu wajar. Periksa batas atau daftar pilihannya.` : longgar ? `Aturanmu hanya memberi peringatan, jadi ${x} tetap bisa masuk. Ubah gaya peringatannya menjadi menolak.` : `Kami mencoba mengisi ${x} di salinan dan aturanmu masih menerimanya. Persempit aturannya.` }; });
  if (c.pesanInput && !v0.pesanInput?.trim() && !v0.judulInput?.trim()) return salah([sidik, 'pesan'], tetapkan('aturan-kurang', 'Aturannya sudah bekerja, tetapi belum ada petunjuk untuk pengisi. Isi bagian pesan masukan di Validasi Data.', sebut(t.l, t.a)));
  return benar('Aturan isian menerima dan menolak contoh dengan benar.');
}

function cekSorot(c: Extract<Cek, { c: 'sorot' }>, k: Ktx): Amatan {
  const s = c.ubah ? ubahSalinan(k.s, c.ubah, k.utama) : k.s, ac = k.varian === undefined ? null : c.ubah ? acuanSetelah(k, c.ubah, false) : k.acuan; const uji: { n: string; l: LembarKerja; b: number; k: number; mau: boolean; dapat: boolean }[] = [];
  for (const [arr, mau] of [[c.ya, true], [c.tidak, false]] as const) for (const di of arr) { const t = tempat(s, di, k.utama); if (!t) return tidakAdaLembar(di); const ta = ac && tempat(ac, di, k.utama); for (const p of titik(t.a)) uji.push({ n: alamat(p.b, p.k), l: t.l, ...p, mau: ac && ta ? tersorot(ac, ta.l, p.b, p.k) : mau, dapat: tersorot(s, t.l, p.b, p.k) }); }
  const buruk = uji.filter((x) => x.mau !== x.dapat); if (!buruk.length) return benar(c.ubah ? 'Sorotan ikut berubah saat data berubah.' : 'Sorotan muncul tepat di tempat yang diminta.');
  return salah(uji.map((x) => x.dapat), () => {
    const x = buruk[0]!; if (!s.mesin.lembar.some((l) => l.meta.cf.length)) return { kode: 'belum-diisi', bukti: sebut(x.l, x), pesan: 'Belum ada format bersyarat di lembar ini. Warna yang dipasang sendiri tidak ikut berubah saat data berubah. Pilih areanya, lalu buka Format Bersyarat.' };
    const apa = buruk.filter((y) => y.b === x.b).length > 1 ? `baris ${x.b + 1}` : `\`${x.n}\` (${katakan(x.l.nilai(x.b, x.k), selDi(x.l, x.b, x.k)?.g?.fmt, k.r)})`; const p = `${c.ubah ? `saat ${daftar(Object.keys(c.ubah))} diganti di salinan, ` : ''}${apa} ${x.mau ? 'belum tersorot, padahal memenuhi syarat' : 'ikut tersorot, padahal tidak memenuhi syarat'}. Periksa syarat dan sel yang dikunci di aturannya.`;
    return { kode: x.mau ? 'syarat-salah' : 'syarat-kurang', bukti: sebut(x.l, x), pesan: p.charAt(0).toUpperCase() + p.slice(1) };
  });
}

const ARTI_RINGKAS: Record<string, string> = { SUM: 'menjumlahkan angkanya', COUNT: 'hanya menghitung banyaknya angka', COUNTA: 'hanya menghitung banyaknya isian', AVERAGE: 'menampilkan rata-ratanya', MIN: 'hanya menampilkan nilai terkecil', MAX: 'hanya menampilkan nilai terbesar' };
function cekPivot(c: Extract<Cek, { c: 'pivot' }>, k: Ktx): Amatan {
  const pilih = (s: Sesi): ReturnType<typeof semuaPivot> => semuaPivot(s).filter((x) => !c.lembar || x.l.nama.toLowerCase() === c.lembar.toLowerCase()); const semua = pilih(k.s);
  if (!semua.length) return salah(['tanpa'], tetapkan('belum-diisi', c.lembar && semuaPivot(k.s).length ? `Pivotnya sudah ada, tetapi bukan di lembar “${c.lembar}”. Letakkan hasilnya di sana.` : 'Belum ada pivot. Ketuk salah satu sel data sumber, lalu sisipkan PivotTable.'));
  const kecil = (x: string[]): string => JSON.stringify(x.map((v) => v.toLowerCase())); const pa = k.acuan ? pilih(k.acuan)[0]?.p : undefined;
  const nilai = semua.map(({ p, l }) => {
    const g: Penjelasan[] = []; const u = (kode: KodeKeliru, pesan: string): void => { g.push({ kode, pesan, bukti: p.area ? sebut(l, wajibArea(p.area)) : undefined }); }; const baru = segar(k.s, p, l);
    if (c.baris && kecil(c.baris) !== kecil(p.baris)) u('ringkasan-salah', `Bagian baris pivotmu berisi ${p.baris.length ? p.baris.join(', ') : 'belum ada bidang'}. Cocokkan lagi: laporan ini diminta dikelompokkan menurut apa?`);
    if (c.kolom && kecil(c.kolom) !== kecil(p.kolom)) u('ringkasan-salah', `Bagian kolom pivotmu berisi ${p.kolom.length ? p.kolom.join(', ') : 'belum ada bidang'}. Periksa pengelompokan mendatar yang diminta.`);
    for (const n of c.nilai) { const x = p.nilai.filter((y) => y.kolom.toLowerCase() === n.kolom.toLowerCase()); if (!x.length) u('ringkasan-salah', `Bidang ${n.kolom} belum masuk ke bagian nilai. Seret bidang itu ke sana.`); else if (!x.some((y) => y.ringkas === n.ringkas)) u('ringkasan-salah', `Bidang ${n.kolom} sedang diringkas dengan ${x[0]!.ringkas}: ${ARTI_RINGKAS[x[0]!.ringkas]}. Buka pengaturan nilainya dan pilih ringkasan yang sesuai pertanyaan.`); }
    if (c.segar && !baru) u('belum-segar', 'Data sumber sudah berubah, tetapi pivot masih memakai salinan lama. Klik pivotnya, lalu pilih Refresh atau Segarkan.');
    if (c.tanpaSaring && Object.keys(p.saring).length) u('filter-tersisa', `Pivot masih disaring menurut ${Object.keys(p.saring).join(', ')}, jadi totalnya belum mewakili semua data. Hapus saringannya.`);
    const hasil: (number | null)[] = []; if (c.hasil && !g.length) for (const [n, v] of Object.entries(c.hasil)) { const x = hasilPivot(p, n), h = k.varian !== undefined && pa ? hasilPivot(pa, n) : v; hasil.push(x); if (h !== null && (x === null || !sama(x, h, { toleransi: 1e-6 * Math.max(1, Math.abs(h)) }))) u(baru ? 'ringkasan-salah' : 'belum-segar', `Untuk “${n}”, pivotmu ${x === null ? 'belum punya hasil' : `menunjukkan ${katakan(x, undefined, k.r)}`}. ${!baru ? 'Salinan datanya belum terbaru, jadi segarkan pivotnya dulu.' : Object.keys(p.saring).length ? 'Periksa saringan yang masih aktif.' : 'Cocokkan area sumber pivot dengan seluruh data.'}`); }
    return { p, g, hasil };
  }).sort((a, b) => a.g.length - b.g.length)[0]!;
  if (!nilai.g.length) return benar('Susunan dan hasil pivot sudah cocok dengan sumbernya.'); const p = nilai.p;
  return salah([p.baris, p.kolom, p.nilai.map((x) => [x.kolom, x.ringkas]), p.saring, nilai.g.map((x) => x.kode), nilai.hasil], () => nilai.g[0]!);
}
function cekSlicer(c: Extract<Cek, { c: 'slicer' }>, k: Ktx): Amatan {
  const cari = (x: Sesi) => x.mesin.lembar.flatMap((l) => l.meta.slicer.filter((y) => y.bidang.toLowerCase() === c.bidang.toLowerCase())); const ada = cari(k.s);
  if (!ada.length) return salah([null], tetapkan('belum-diisi', `Belum ada slicer untuk bidang ${c.bidang}. Slicer adalah tombol-tombol penyaring; tambahkan dari pivot atau tabel yang aktif.`));
  const harus = c.pilih === undefined ? undefined : k.varian === undefined || !k.acuan ? c.pilih : cari(k.acuan)[0]?.pilih ?? null; const himpun = (p: string[] | null): string => JSON.stringify(p && p.map((x) => x.toLowerCase()).sort());
  const nilai = ada.map((y) => ({ y, n: (c.menghubungkan ?? 0) <= y.pivot.length + (y.tabel ? 1 : 0), p: harus === undefined || himpun(harus) === himpun(y.pilih) })); if (nilai.some((x) => x.n && x.p)) return benar(`Slicer ${c.bidang} sudah sesuai.`);
  const x = nilai.find((q) => q.n) ?? nilai[0]!, isi = x.y.pilih ? x.y.pilih.map((v) => `“${v}”`).join(', ') : 'semua';
  return salah([x.y.pivot.length, x.y.pilih], !x.n ? tetapkan('visual-salah', `Slicer ${c.bidang} baru terhubung ke ${x.y.pivot.length} pivot, padahal perlu ${c.menghubungkan}. Buka pengaturan hubungannya, lalu centang pivot yang belum ikut.`) : harus === null ? tetapkan('filter-tersisa', `Slicer ${c.bidang} masih menyaring ${isi}. Tekan tombol hapus saringan supaya semua data tampil lagi.`) : tetapkan('syarat-salah', `Pilihan slicer ${c.bidang} belum sesuai permintaan. Sekarang yang aktif: ${isi}.`));
}

const ALASAN_GRAFIK: Record<string, string> = { lingkaran: 'Lingkaran hanya cocok untuk bagian dari keseluruhan.', garis: 'Garis menekankan perubahan dari waktu ke waktu.', kolom: 'Kolom cocok membandingkan kelompok.', batang: 'Batang cocok membandingkan banyak nama kelompok.', sebar: 'Sebar cocok melihat hubungan dua angka.', area: 'Area menekankan besarnya total.', kombinasi: 'Kombinasi memadukan dua satuan.' };
const sidikGrafik = (g: Grafik): unknown => [g.jenis, !!g.judul.trim(), !!g.sumbuX, !!g.sumbuY, g.mulaiNol !== false, g.kategori, g.seri.map((s) => s.nilai), !!g.pivot];
function cekGrafik(c: Extract<Cek, { c: 'grafik' }>, k: Ktx): Amatan {
  const semua = k.s.mesin.lembar.flatMap((l) => l.meta.grafik.map((g) => ({ g, l }))); if (!semua.length) return salah(['tanpa'], tetapkan('belum-diisi', 'Belum ada grafik. Pilih label beserta angkanya, lalu sisipkan grafik.'));
  const norm = (x: string, lembar: string): string => { const p = pecahLembar(x), r = uraiArea(p.alamat.replace(/\$/g, '')); return `${(p.lembar ?? lembar).toLowerCase()}!${r ? namaArea(r) : p.alamat}`; }; const mau = (x: string): string => norm(x, tempat(k.s, 'A1', k.utama)!.l.nama);
  const nilai = semua.map(({ g, l }) => {
    const m: Penjelasan[] = []; const u = (pesan: string): void => { m.push({ kode: 'visual-salah', pesan, bukti: sebutArea(l.nama, g.di) }); }; const data = [g.kategori, ...g.seri.map((x) => x.nilai)].filter(Boolean).map((x) => norm(x, l.nama));
    if (c.pivot && !g.pivot) u('Grafik ini mengambil sel biasa, bukan pivot. Klik di dalam pivot dulu, lalu sisipkan grafik dari sana supaya ikut disaring.');
    if (c.jenis && !c.jenis.includes(g.jenis)) u(`Grafikmu berjenis ${g.jenis}. ${ALASAN_GRAFIK[g.jenis] ?? ''} Pilih jenis yang lebih cocok untuk pertanyaan ini.`);
    if (c.kategori && !g.pivot && norm(g.kategori, l.nama) !== mau(c.kategori)) u(`Label grafik diambil dari \`${g.kategori || '(kosong)'}\`. Periksa lagi area yang berisi nama kelompoknya, dari baris data pertama sampai terakhir.`);
    if (!g.pivot && (c.memuat ?? []).some((x) => !data.includes(mau(x)))) u(`Data grafik belum lengkap. Sekarang angkanya dari ${daftar(g.seri.map((x) => x.nilai)) || 'area kosong'}. Bandingkan dengan area data yang diminta.`);
    if (c.berjudul && (!g.judul.trim() || /^(judul( grafik)?|chart title|grafik\s*\d*)$/i.test(g.judul.trim()))) u('Grafik belum punya judul yang bercerita. Tulis judul yang menyebut apa yang diukur dan periodenya.');
    if (c.sumbuBernama && g.jenis !== 'lingkaran' && !(g.sumbuX?.trim() && g.sumbuY?.trim())) u(`Sumbu ${g.sumbuX?.trim() ? 'tegak' : 'datar'} belum diberi nama, jadi pembaca harus menebak. Tambahkan nama dan satuannya.`);
    if (c.mulaiNol && g.mulaiNol === false) u('Sumbu angka tidak dimulai dari nol, sehingga beda kecil tampak besar. Atur batas bawah sumbu menjadi 0.');
    return { g, m };
  }).sort((a, b) => a.m.length - b.m.length)[0]!;
  return nilai.m.length ? salah([sidikGrafik(nilai.g), nilai.m.length], () => nilai.m[0]!) : benar('Grafik sudah sesuai dengan datanya.');
}
