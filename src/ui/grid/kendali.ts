import { alamat, didalam, beririsan, hurufKolom, MAKS_BARIS, MAKS_KOLOM, namaArea, wajibArea, wajibTitik, kutipLembar, type Area, type Titik } from '@/inti/alamat';
import type { Aksi, HasilAksi } from '@/inti/aksi';
import { tampil } from '@/inti/format';
import { keKanonik } from '@/inti/leksikal';
import { kunciSel, type LembarKerja } from '@/inti/mesin';
import type { Gaya, Validasi } from '@/inti/model';
import { urai } from '@/inti/pengurai';
import type { Sesi } from '@/inti/sesi';
import { validasiDi } from '@/inti/validasi';
import { apakahRumus, cariSaran, lengkapiKurung, siklusDolar, tempatTunjuk, type Saran } from './rumus';
import { amankanTempelan, dariTSV, keTSV } from './papan';
import { teksSunting } from './sajian';

export type Arah = 'bawah' | 'atas' | 'kanan' | 'kiri';
export interface Suntingan {
  lembar: string; b: number; k: number;
  teks: string; asal: string; awal: number; akhir: number;
  /** masuk: baru mengetik, panah pindah sel. sunting: panah menggerakkan kursor. */ mode: 'masuk' | 'sunting';
  tempat: 'sel' | 'bilah';
  /** rujukan yang baru ditunjuk dan masih bisa ditarik */ tunjuk: { dari: number; sampai: number; lembar: string; jangkar: Titik; ujung: Titik } | null;
  galat: string | null;
}
export type NamaDialog = 'warna' | 'batas' | 'lebar' | 'tinggi' | 'urut' | 'tabel' | 'validasi' | 'cari' | 'lembarNama'
  | 'pivot' | 'grafik' | 'slicer' | 'sorot' | 'berkas' | 'nama';
export interface Salinan { lembar: string; area: string; potong: boolean; tsv: string }
const MAKS_BARIS_UI = 100_000, MAKS_KOLOM_UI = 702;
const jepit = (x: number, a: number, z: number): number => Math.max(a, Math.min(z, x));
const KOMA = 'Koma dibaca sebagai pemisah argumen. Pada setelan Indonesia, pemisahnya titik koma (;).';

/** Keadaan antarmuka satu ruang kerja: suntingan, papan klip, pesan. Isi buku kerja tetap hanya ada di `Sesi`. */
export class KendaliGrid {
  sunting: Suntingan | null = null;
  salinan: Salinan | null = null;
  pesan: { teks: string; jenis: 'bahaya' | 'info' } | null = null;
  saran: { dari: number; sampai: number; daftar: Saran[]; pilih: number } | null = null;
  /** HP: gagang kanan-bawah sedang berfungsi mengisi otomatis */ modeIsi = false;
  /** naik setiap kali grid harus mengambil fokus */ mintaFokus = 0;
  /** naik setiap kali kolom ketik harus mengambil fokus dan memasang kursor */ mintaKursor = 0;
  bacaSaja = false;
  dialog: NamaDialog | null = null;
  versi = 0;
  private pendengar = new Set<() => void>();
  private kolomTab: number | null = null;
  private pilihanLembar = new Map<string, string>();
  private saranDitutup = '';
  constructor(readonly sesi: Sesi) {}
  dengar = (f: () => void): (() => void) => { this.pendengar.add(f); return () => { this.pendengar.delete(f); }; };
  dengarSesi = (f: () => void): (() => void) => this.sesi.dengar(f);
  kabari(): void { this.versi++; this.pendengar.forEach((f) => f()); }

  get l(): LembarKerja { return this.sesi.lembar; }
  get aktif(): Titik { return wajibTitik(this.sesi.pilihan.di); }
  get area(): Area { return wajibArea(this.sesi.pilihan.area); }
  /** Sudut yang bergerak saat pilihan diperluas (seberang sel aktif). */
  get ujung(): Titik { const r = this.area, t = this.aktif; return { b: t.b === r.b1 ? r.b2 : r.b1, k: t.k === r.k1 ? r.k2 : r.k1 }; }

  jalankan(a: Aksi): HasilAksi {
    const h = this.sesi.jalankan(a);
    if (!h.ok) this.pesan = { teks: h.pesan ?? 'Perintah ini belum bisa dijalankan.', jenis: 'bahaya' };
    else if (h.catatan) this.pesan = { teks: h.catatan === 'koma-sebagai-pemisah' ? KOMA : h.catatan, jenis: 'info' };
    else if (a.t !== 'pilih') this.pesan = null;
    this.kabari(); return h;
  }
  info(teks: string): void { this.pesan = { teks, jenis: 'info' }; this.kabari(); }
  bukaDialog(d: NamaDialog | null): void { this.dialog = d; if (!d) this.mintaFokus++; this.kabari(); }
  tutupPesan(): void { this.pesan = null; this.kabari(); }

  // ---------- pemilihan ----------
  private gabungDi(b: number, k: number): Area | undefined { return this.l.meta.gabung.map(wajibArea).find((g) => didalam(g, b, k)); }
  private perluasGabung(r: Area): Area {
    let a = r; const gs = this.l.meta.gabung.map(wajibArea);
    for (let ubah = true; ubah; ) { ubah = false; for (const g of gs) if (beririsan(g, a) && !(g.b1 >= a.b1 && g.b2 <= a.b2 && g.k1 >= a.k1 && g.k2 <= a.k2)) { a = { b1: Math.min(a.b1, g.b1), k1: Math.min(a.k1, g.k1), b2: Math.max(a.b2, g.b2), k2: Math.max(a.k2, g.k2) }; ubah = true; } }
    return a;
  }
  /** Pilih area; sel aktif berada di sudut yang terdekat dengan `aktif`. */
  pilihArea(r0: Area, aktif: Titik = { b: r0.b1, k: r0.k1 }): void {
    const penuhB = r0.b1 === 0 && r0.b2 === MAKS_BARIS - 1, penuhK = r0.k1 === 0 && r0.k2 === MAKS_KOLOM - 1;
    let di: string;
    if (penuhB || penuhK) di = namaArea(r0);
    else {
      const r = this.perluasGabung(r0), b = aktif.b >= r.b2 ? r.b2 : r.b1, k = aktif.k >= r.k2 ? r.k2 : r.k1, a = alamat(b, k), z = alamat(b === r.b1 ? r.b2 : r.b1, k === r.k1 ? r.k2 : r.k1);
      di = a === z ? a : `${a}:${z}`;
    }
    const p = this.sesi.pilihan, awal = penuhB || penuhK ? alamat(r0.b1, r0.k1) : di.split(':')[0]!;
    if (p.lembar === this.l.nama && p.area === namaArea(wajibArea(di)) && p.di === awal) return;
    this.jalankan({ t: 'pilih', di }); this.pilihanLembar.set(this.l.nama, di);
  }
  pilihTitik(b: number, k: number): void { this.kolomTab = null; this.pilihArea({ b1: b, k1: k, b2: b, k2: k }); }
  perluasKe(b: number, k: number): void { const a = this.aktif; this.pilihArea({ b1: Math.min(a.b, b), k1: Math.min(a.k, k), b2: Math.max(a.b, b), k2: Math.max(a.k, k) }, a); }
  pilihKolom(k: number, perluas = false): void { const j = perluas ? this.aktif.k : k; this.pilihArea({ b1: 0, b2: MAKS_BARIS - 1, k1: Math.min(j, k), k2: Math.max(j, k) }); }
  pilihBaris(b: number, perluas = false): void { const j = perluas ? this.aktif.b : b; this.pilihArea({ k1: 0, k2: MAKS_KOLOM - 1, b1: Math.min(j, b), b2: Math.max(j, b) }); }
  pilihSemua(): void { const u = this.l.terpakai(); this.pilihArea(this.sesi.pilihan.area === namaArea(u) ? { b1: 0, k1: 0, b2: Math.max(u.b2, 99), k2: Math.max(u.k2, 25) } : u); }

  private batasB(): number { return Math.max(MAKS_BARIS_UI, this.l.maksB + 1) - 1; }
  private batasK(): number { return Math.max(MAKS_KOLOM_UI, this.l.maksK + 1) - 1; }
  /** Satu langkah dari `t`, melewati baris yang disaring dan sel gabungan. */
  langkah(t: Titik, db: number, dk: number): Titik {
    const g = this.gabungDi(t.b, t.k), s = new Set(this.l.meta.barisSembunyi); let { b, k } = t;
    if (db) { b = db > 0 ? (g?.b2 ?? b) + 1 : (g?.b1 ?? b) - 1; while (s.has(b)) b += db; if (b < 0) b = t.b; }
    if (dk) k = dk > 0 ? (g?.k2 ?? k) + 1 : (g?.k1 ?? k) - 1;
    b = jepit(b, 0, this.batasB()); k = jepit(k, 0, this.batasK()); const h = this.gabungDi(b, k);
    return h ? { b: h.b1, k: h.k1 } : { b, k };
  }
  /** Lompat ke tepi data seperti Ctrl+panah. */
  lompat(t: Titik, db: number, dk: number): Titik {
    const l = this.l, zb = this.batasB(), zk = this.batasK();
    const isi = (p: Titik): boolean => l.nilai(p.b, p.k) !== null, maju = (p: Titik): Titik => ({ b: p.b + db, k: p.k + dk }), sah = (p: Titik): boolean => p.b >= 0 && p.k >= 0 && p.b <= zb && p.k <= zk;
    let p = maju(t); if (!sah(p)) return t;
    if (isi(t) && isi(p)) { while (sah(maju(p)) && isi(maju(p))) p = maju(p); return p; }
    while (!isi(p)) { if ((db > 0 && p.b > l.maksB) || (dk > 0 && p.k > l.maksK)) return { b: db ? zb : p.b, k: dk ? zk : p.k }; if (!sah(maju(p))) return p; p = maju(p); }
    return p;
  }
  gerak(db: number, dk: number, o: { perluas?: boolean; lompat?: boolean } = {}): void {
    this.kolomTab = null; const dari = o.perluas ? this.ujung : this.aktif, t = o.lompat ? this.lompat(dari, db, dk) : this.langkah(dari, db, dk);
    if (o.perluas) this.perluasKe(t.b, t.k); else this.pilihTitik(t.b, t.k);
  }
  pindahTab(arah: Arah): void {
    const t = this.aktif, ke = (b: number, k: number): void => this.pilihArea({ b1: b, k1: k, b2: b, k2: k });
    if (arah === 'kanan' || arah === 'kiri') { this.kolomTab ??= t.k; const n = this.langkah(t, 0, arah === 'kanan' ? 1 : -1); ke(n.b, n.k); return; }
    const n = this.langkah(t, arah === 'bawah' ? 1 : -1, 0), k = arah === 'bawah' ? (this.kolomTab ?? n.k) : n.k; this.kolomTab = null; ke(n.b, k);
  }
  lembarKe(nama: string): void {
    const lama = this.l.nama; if (nama === lama) return;
    this.pilihanLembar.set(lama, this.sesi.pilihan.area);
    this.jalankan({ t: 'lembarAktif', nama }); const p = this.pilihanLembar.get(nama); if (p && !this.sunting) this.jalankan({ t: 'pilih', di: p });
  }

  // ---------- menyunting ----------
  mulai(o: { teks?: string; mode?: 'masuk' | 'sunting'; tempat?: 'sel' | 'bilah'; /** ketikan berikutnya mengganti isi lama */ ganti?: boolean } = {}): boolean {
    if (this.bacaSaja) return false;
    if (this.sunting) { if (o.tempat && o.tempat !== this.sunting.tempat) { this.sunting = { ...this.sunting, tempat: o.tempat }; this.kabari(); } return true; }
    const { b, k } = this.aktif, q = kunciSel(b, k), j = this.l.tumpah.get(q);
    if (j !== undefined && this.l.sel.get(q)?.f === undefined) { const p = this.l.areaTumpah.get(j); if (p) { this.info(`Isi ini berasal dari rumus di ${alamat(p.b1, p.k1)}. Ubah rumusnya di sana.`); return false; } }
    const asal = teksSunting(this.l, b, k, this.sesi.regional), teks = o.teks ?? asal;
    this.sunting = { lembar: this.l.nama, b, k, teks, asal, awal: o.ganti && !apakahRumus(teks) ? 0 : teks.length, akhir: teks.length, mode: o.mode ?? 'sunting', tempat: o.tempat ?? 'sel', tunjuk: null, galat: null };
    this.pesan = null; this.saranDitutup = ''; this.ubahTeks({}); return true;
  }
  /** Perbarui suntingan dari program (bukan dari ketikan) lalu pasang ulang kursor. */
  private ubahTeks(u: Partial<Suntingan>): void { this.sunting = { ...this.sunting!, galat: null, ...u }; this.mintaKursor++; this.segarkanSaran(); this.kabari(); }
  ketik(teks: string, awal: number, akhir = awal): void { if (!this.sunting) return; this.sunting = { ...this.sunting, teks, awal, akhir, tunjuk: null, galat: null }; this.segarkanSaran(); this.kabari(); }
  kursor(awal: number, akhir: number): void {
    const s = this.sunting; if (!s || (s.awal === awal && s.akhir === akhir)) return;
    this.sunting = { ...s, awal, akhir, tunjuk: s.tunjuk && awal === s.tunjuk.sampai && akhir === awal ? s.tunjuk : null }; this.segarkanSaran(); this.kabari();
  }
  /** Sisipkan teks pada kursor, mis. dari tombol bantu di HP. */
  sisip(t: string): void {
    if (!this.sunting && !this.mulai({ teks: '', mode: 'masuk', tempat: 'bilah' })) return;
    const s = this.sunting!, p = s.awal + t.length; this.ubahTeks({ teks: s.teks.slice(0, s.awal) + t + s.teks.slice(s.akhir), awal: p, akhir: p, tunjuk: null });
  }
  batal(): void { const s = this.sunting; if (!s) return; this.sunting = null; this.saran = null; this.pulang(s); this.mintaFokus++; this.kabari(); }
  private pulang(s: Suntingan): void { if (this.l.nama !== s.lembar) this.sesi.jalankan({ t: 'lembarAktif', nama: s.lembar }); if (this.sesi.pilihan.di !== alamat(s.b, s.k) || this.sesi.pilihan.lembar !== s.lembar) this.sesi.jalankan({ t: 'pilih', di: alamat(s.b, s.k) }); }
  /** Simpan ketikan. `false` bila ditolak (suntingan tetap terbuka). */
  selesai(arah: Arah | null = null): boolean {
    const s = this.sunting; if (!s) return true;
    if (s.teks !== s.asal) {
      let teks = s.teks; const r = this.sesi.regional;
      if (apakahRumus(teks) && teks.length > 1) { try { urai(keKanonik(teks, r).rumus); } catch { teks = lengkapiKurung(teks, r); } }
      const h = this.sesi.jalankan({ t: 'isi', di: alamat(s.b, s.k), ketik: teks, lokal: true, lembar: s.lembar });
      if (!h.ok) { this.saranDitutup = s.teks; this.ubahTeks({ galat: h.pesan ?? 'Isian ini belum bisa disimpan.' }); return false; }
      this.pesan = h.catatan === 'koma-sebagai-pemisah' ? { teks: KOMA, jenis: 'info' } : null; this.salinan = null;
    }
    this.sunting = null; this.saran = null; this.pulang(s); if (arah) this.pindahTab(arah); this.mintaFokus++; this.kabari(); return true;
  }
  ubahMode(m?: 'masuk' | 'sunting'): void { const s = this.sunting; if (s) { this.sunting = { ...s, mode: m ?? (s.mode === 'masuk' ? 'sunting' : 'masuk') }; this.kabari(); } }
  f4(): void { const s = this.sunting; if (!s) return; const h = siklusDolar(s.teks, s.awal, this.sesi.regional); if (h) this.ubahTeks({ teks: h.teks, awal: h.akhir, akhir: h.akhir, tunjuk: s.tunjuk ? { ...s.tunjuk, dari: h.awal, sampai: h.akhir } : null }); }
  /** `$` di bilah bantu: siklus bila kursor pada rujukan, selain itu sisipkan. */
  dolar(): void { const s = this.sunting; if (s && siklusDolar(s.teks, s.awal, this.sesi.regional)) this.f4(); else this.sisip('$'); }

  // ---------- menunjuk sel saat menulis rumus ----------
  get bisaTunjuk(): boolean { const s = this.sunting; return !!s && s.awal === s.akhir && (s.tunjuk !== null || tempatTunjuk(s.teks, s.awal, this.sesi.regional) !== null); }
  tunjuk(jangkar: Titik, ujung: Titik = jangkar): boolean {
    const s = this.sunting; if (!s || !this.bisaTunjuk) return false;
    const t = s.tunjuk ?? tempatTunjuk(s.teks, s.awal, this.sesi.regional)!;
    const g = this.perluasGabung({ b1: Math.min(jangkar.b, ujung.b), k1: Math.min(jangkar.k, ujung.k), b2: Math.max(jangkar.b, ujung.b), k2: Math.max(jangkar.k, ujung.k) });
    const a = (this.l.nama === s.lembar ? '' : `${kutipLembar(this.l.nama)}!`) + (this.l.meta.gabung.includes(namaArea(g)) ? alamat(g.b1, g.k1) : namaArea(g)), sampai = t.dari + a.length;
    this.ubahTeks({ teks: s.teks.slice(0, t.dari) + a + s.teks.slice(t.sampai), awal: sampai, akhir: sampai, tunjuk: { dari: t.dari, sampai, lembar: this.l.nama, jangkar, ujung } }); return true;
  }
  tunjukGerak(db: number, dk: number, o: { perluas?: boolean; lompat?: boolean } = {}): boolean {
    const s = this.sunting; if (!s || !this.bisaTunjuk) return false;
    const u = s.tunjuk?.lembar === this.l.nama ? s.tunjuk.ujung : this.l.nama === s.lembar ? { b: s.b, k: s.k } : { b: 0, k: 0 };
    const n = o.lompat ? this.lompat(u, db, dk) : this.langkah(u, db, dk); return this.tunjuk(o.perluas && s.tunjuk ? s.tunjuk.jangkar : n, n);
  }

  // ---------- saran fungsi ----------
  private segarkanSaran(): void {
    const s = this.sunting; if (!s || s.awal !== s.akhir) { this.saran = null; return; }
    const nama = [...this.sesi.mesin.lembar.flatMap((l) => l.meta.tabel.map((t) => ({ teks: t.nama, guna: 'Tabel' }))), ...[...this.sesi.mesin.nama.keys()].map((n) => ({ teks: n, guna: 'Nama' }))];
    const c = s.tunjuk ? null : cariSaran(s.teks, s.awal, this.sesi.regional, nama); this.saran = c && s.teks !== this.saranDitutup ? { ...c, pilih: 0 } : null;
  }
  pilihSaran(i: number): void { if (!this.saran) return; const n = this.saran.daftar.length; this.saran = { ...this.saran, pilih: (i + n) % n }; this.kabari(); }
  tutupSaran(): void { this.saranDitutup = this.sunting?.teks ?? ''; this.saran = null; this.kabari(); }
  pakaiSaran(i = this.saran?.pilih ?? 0): void {
    const c = this.saran, s = this.sunting; if (!c || !s) return; const x = c.daftar[i]!.sisip, sisa = s.teks.slice(c.sampai), p = c.dari + x.length;
    this.ubahTeks({ teks: s.teks.slice(0, c.dari) + x + (x.endsWith('(') && sisa.startsWith('(') ? sisa.slice(1) : sisa), awal: p, akhir: p, tunjuk: null });
  }

  // ---------- papan klip ----------
  areaTerbatas(): Area { const r = this.area, u = this.l.terpakai(); return { b1: r.b1, k1: r.k1, b2: r.b2 === MAKS_BARIS - 1 ? Math.max(r.b1, u.b2) : r.b2, k2: r.k2 === MAKS_KOLOM - 1 ? Math.max(r.k1, u.k2) : r.k2 }; }
  salin(potong = false): string {
    const r = this.areaTerbatas(), s = new Set(this.l.meta.barisSembunyi), baris: string[][] = [];
    for (let b = r.b1; b <= r.b2; b++) if (!s.has(b)) baris.push(Array.from({ length: r.k2 - r.k1 + 1 }, (_, i) => tampil(this.l.nilai(b, r.k1 + i), this.l.sel.get(kunciSel(b, r.k1 + i))?.g?.fmt, this.sesi.regional)));
    const tsv = keTSV(baris); this.salinan = { lembar: this.l.nama, area: namaArea(r), potong, tsv }; this.pesan = null; this.kabari(); return tsv;
  }
  /** Tempel. `teksLuar` dari papan klip sistem; bila sama dengan salinan internal, rumus dan format ikut. */
  tempel(teksLuar: string | null, hanya?: 'nilai' | 'format' | 'rumus'): HasilAksi {
    const c = this.salinan, rapikan = (s: string): string => s.replace(/\r\n/g, '\n').replace(/\n$/, ''), a = this.area, di = alamat(a.b1, a.k1);
    if (c && this.sesi.mesin.cariLembar(c.lembar) && (teksLuar === null || rapikan(teksLuar) === rapikan(c.tsv))) {
      const r = wajibArea(c.area);
      if (!c.potong && !hanya && this.sesi.cari(c.lembar).meta.barisSembunyi.some((b) => b >= r.b1 && b <= r.b2)) return this.jalankan({ t: 'isiBanyak', di, baris: dariTSV(c.tsv), lokal: true });
      const antar = c.lembar === this.l.nama ? {} : { lembar: c.lembar, lembarTujuan: this.l.nama };
      const h = this.jalankan(c.potong && !hanya ? { t: 'potong', dari: c.area, ke: di, ...antar } : { t: 'salin', dari: c.area, ke: namaArea(this.areaTerbatas()), ...(hanya ? { hanya } : {}), ...antar }); if (h.ok && c.potong) this.salinan = null; this.kabari(); return h;
    }
    if (!teksLuar) { this.info('Belum ada yang disalin. Pilih sel, lalu Salin.'); return { ok: false }; }
    const baris = amankanTempelan(dariTSV(teksLuar)), h = this.jalankan({ t: 'isiBanyak', di, baris, lokal: true });
    if (h.ok) this.pilihArea({ b1: a.b1, k1: a.k1, b2: a.b1 + baris.length - 1, k2: a.k1 + baris[0]!.length - 1 }); return h;
  }

  // ---------- perintah siap pakai ----------
  hapusIsi(): void { this.jalankan({ t: 'hapusIsi', di: this.sesi.pilihan.area }); }
  get gayaAktif(): Gaya { const t = this.aktif; return this.l.sel.get(kunciSel(t.b, t.k))?.g ?? {}; }
  gaya(g: Gaya): void { this.jalankan({ t: 'format', di: this.sesi.pilihan.area, gaya: g }); }
  alihkan(n: 'tebal' | 'miring' | 'garisBawah' | 'bungkus'): void { this.gaya({ [n]: !this.gayaAktif[n] }); }
  isiKe(ke: Area): void { const dari = namaArea(this.areaTerbatas()); if (dari === namaArea(ke)) return; if (this.jalankan({ t: 'isiOtomatis', dari, ke: namaArea(ke) }).ok) this.pilihArea(ke); }
  /** Klik ganda gagang isi: turun sejauh kolom tetangga terisi. */
  isiSampaiTetangga(): void { const r = this.areaTerbatas(), l = this.l; for (const k of [r.k1 - 1, r.k2 + 1]) { if (k < 0 || l.nilai(r.b2 + 1, k) === null) continue; let b = r.b2; while (l.nilai(b + 1, k) !== null) b++; this.isiKe({ ...r, b2: b }); return; } }
  /** Ctrl+D / Ctrl+R: sel pertama pilihan disalin ke sisanya. */
  isiArah(arah: 'bawah' | 'kanan'): void {
    const r = this.areaTerbatas(), tegak = arah === 'bawah'; if (tegak ? r.b1 === r.b2 : r.k1 === r.k2) { this.info(`Pilih sel sumber beserta sel di ${tegak ? 'bawahnya' : 'kanannya'}, lalu ulangi.`); return; }
    const p = this.sesi.pilihan.area; if (this.jalankan({ t: 'salin', dari: namaArea(tegak ? { ...r, b2: r.b1 } : { ...r, k2: r.k1 }), ke: namaArea(tegak ? { ...r, b1: r.b1 + 1 } : { ...r, k1: r.k1 + 1 }) }).ok) this.jalankan({ t: 'pilih', di: p });
  }
  tanggalHariIni(): void { const d = new Date(), t = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`; if (this.sunting) this.sisip(t); else this.jalankan({ t: 'isi', di: this.sesi.pilihan.di, ketik: t, lokal: true }); }
  /** Area data di sekitar sel aktif bila hanya satu sel terpilih (untuk urut, saring, tabel). */
  areaData(): Area {
    const a = this.areaTerbatas(); if (a.b1 !== a.b2 || a.k1 !== a.k2) return a; const l = this.l;
    const isi = (b1: number, k1: number, b2: number, k2: number): boolean => { for (let b = b1; b <= b2; b++) for (let k = k1; k <= k2; k++) if (l.nilai(b, k) !== null) return true; return false; };
    for (let ubah = true; ubah; ) {
      ubah = false;
      if (a.b1 > 0 && isi(a.b1 - 1, a.k1, a.b1 - 1, a.k2)) { a.b1--; ubah = true; } if (a.b2 < l.maksB && isi(a.b2 + 1, a.k1, a.b2 + 1, a.k2)) { a.b2++; ubah = true; }
      if (a.k1 > 0 && isi(a.b1, a.k1 - 1, a.b2, a.k1 - 1)) { a.k1--; ubah = true; } if (a.k2 < l.maksK && isi(a.b1, a.k2 + 1, a.b2, a.k2 + 1)) { a.k2++; ubah = true; }
    }
    return a;
  }
  /** Pas-kan lebar kolom ke isi terpanjang. */
  pasLebar(k: number, ukur: (teks: string) => number): void {
    let w = 0; for (const [q, s] of this.l.sel) if (q % MAKS_KOLOM === k) w = Math.max(w, ukur(tampil(s.v, s.g?.fmt, this.sesi.regional)) * (s.g?.tebal ? 1.08 : 1));
    if (w) this.jalankan({ t: 'lebarKolom', kolom: hurufKolom(k), px: Math.ceil(w) + 16 });
  }
  validasiAktif(): Validasi | undefined { const t = this.aktif; return validasiDi(this.l, t.b, t.k); }
}
