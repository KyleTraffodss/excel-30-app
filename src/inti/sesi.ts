import { alamat, didalam, beririsan, hurufKolom, indeksKolom, MAKS_BARIS, MAKS_KOLOM, namaArea, uraiAlamat, uraiArea, wajibArea, wajibTitik, type Area } from './alamat';
import type { Aksi, HasilAksi } from './aksi';
import { bandingUrut } from './fungsi/dasar';
import { bacaMasukan } from './masukan';
import { barisDari, KalkulasiTerlaluLama, kolomDari, kunciSel, LembarKerja, Mesin, type Sel } from './mesin';
import type { BukuJSON, Gaya, MetaLembar, SelJSON } from './model';
import { keTeks, type Nilai } from './nilai';
import { geserRumus, KANONIK, type Regional } from './leksikal';
import { SalahRumus, urai } from './pengurai';
import { gantiNamaLembar, geserNamaArea, geserSumbu, sesuaikanStruktur, type UbahStruktur } from './struktur';
import { hitungBarisSembunyi } from './saring';
import { periksaValidasi } from './validasi';
import { segarkanPivot, tataPivot } from './pivot';

export interface Pilihan { lembar: string; /** sel aktif */ di: string; /** area terpilih, termasuk sel aktif */ area: string }
/** Lembar dirujuk lewat nama: id mesin berganti setiap kali buku dimuat ulang oleh undo struktur. */
interface Tambalan { sel: { lembar: string; q: number; sebelum: Potret; sesudah: Potret }[]; meta: { lembar: string; sebelum: MetaLembar; sesudah: MetaLembar }[] }
type Potret = { v: Nilai; f?: string; g?: Gaya } | null;
type Langkah = { tambalan: Tambalan } | { buku: { sebelum: BukuJSON; sesudah: BukuJSON } };
const MAKS_RIWAYAT = 100;
class Ditolak extends Error { constructor(p: string, readonly posisi?: number) { super(p); } }

/** Buku kerja hidup: satu sumber kebenaran untuk UI, penilai, dan penyimpanan. */
export class Sesi {
  mesin: Mesin;
  regional: Regional;
  aktif = 0;
  pilihan: Pilihan;
  /** jejak aksi sejak sesi dibuat (dipakai penilai proses) */
  readonly jejak: Aksi[] = [];
  private mundur: Langkah[] = []; private maju: Langkah[] = [];
  private pendengar = new Set<() => void>();
  private rekam: Map<string, { id: number; q: number; sebelum: Potret }> | null = null;
  private rekamMeta: Map<number, MetaLembar> | null = null;
  versi = 0;
  galatHitung: string | null = null;

  constructor(buku: BukuJSON, opsi: { regional?: Regional; jam?: () => Date; /** jejak tersimpan, supaya cek proses tetap lulus setelah muat ulang */ jejak?: Aksi[] } = {}) {
    if (opsi.jejak) this.jejak.push(...opsi.jejak);
    this.mesin = Mesin.dari(buku); this.regional = opsi.regional ?? KANONIK;
    if (opsi.jam) { this.mesin.jam = opsi.jam; this.mesin.hitung(); }
    this.aktif = Math.min(buku.aktif, this.mesin.lembar.length - 1);
    // Baris tersembunyi ikut tersimpan; dihitung hanya bila data awal belum memuatnya (filter tidak diterapkan ulang diam-diam).
    for (const [i, l] of this.mesin.lembar.entries()) if (!buku.lembar[i]?.meta?.barisSembunyi) this.segarkanTampilan(l);
    this.pilihan = { lembar: this.lembar.nama, di: 'A1', area: 'A1' };
  }
  get lembar(): LembarKerja { return this.mesin.lembar[this.aktif]!; }
  get bisaUrung(): boolean { return this.mundur.length > 0; }
  get bisaUlang(): boolean { return this.maju.length > 0; }
  dengar(f: () => void): () => void { this.pendengar.add(f); return () => this.pendengar.delete(f); }
  private kabari(): void { this.versi++; this.pendengar.forEach((f) => f()); }
  keBuku(): BukuJSON { return this.mesin.keBuku(this.aktif); }
  /** Salinan terisolasi, mis. untuk uji mutasi. Tidak membawa riwayat. */
  salinan(): Sesi { const s = new Sesi(this.keBuku(), { regional: this.regional, jam: this.mesin.jam }); return s; }
  nilai(a: string, lembar?: string): Nilai { const t = wajibTitik(a); return (lembar ? this.cari(lembar) : this.lembar).nilai(t.b, t.k); }
  sel(a: string, lembar?: string): Sel | undefined { const t = wajibTitik(a); return (lembar ? this.cari(lembar) : this.lembar).sel.get(kunciSel(t.b, t.k)); }
  cari(nama: string): LembarKerja { const l = this.mesin.cariLembar(nama); if (!l) throw new Ditolak(`Lembar “${nama}” tidak ada.`); return l; }

  jalankan(a: Aksi): HasilAksi {
    if (a.t === 'urungkan' || a.t === 'ulangi') { const ok = a.t === 'urungkan' ? this.urung() : this.ulang(); if (ok) { this.jejak.push(a); this.kabari(); } return ok ? { ok } : { ok, pesan: a.t === 'urungkan' ? 'Belum ada yang bisa dibatalkan.' : 'Belum ada yang bisa diulangi.' }; }
    this.galatHitung = null;
    try {
      const l = a.lembar === undefined ? this.lembar : this.cari(a.lembar);
      const catatan = STRUKTUR.has(a.t) ? this.lewatBuku(() => this.kerjakan(a, l)) : this.lewatTambalan(a, l);
      this.jejak.push(a); this.kabari();
      return catatan ? { ok: true, catatan } : { ok: true };
    } catch (e) {
      this.rekam = null; this.rekamMeta = null;
      if (e instanceof Ditolak) return { ok: false, pesan: e.message, ...(e.posisi === undefined ? {} : { posisi: e.posisi }) };
      if (e instanceof SalahRumus) return { ok: false, pesan: e.message, posisi: e.posisi };
      throw e;
    }
  }
  private hitung(): void { try { this.mesin.hitung(); } catch (e) { if (!(e instanceof KalkulasiTerlaluLama)) throw e; this.galatHitung = e.message; } }
  private dorong(l: Langkah): void { this.mundur.push(l); if (this.mundur.length > MAKS_RIWAYAT) this.mundur.shift(); this.maju = []; }
  private lewatTambalan(a: Aksi, l: LembarKerja): string | undefined {
    this.rekam = new Map(); this.rekamMeta = new Map();
    let catatan: string | undefined;
    try { catatan = this.kerjakan(a, l); } catch (e) { const t = this.tutupRekam(); if (t) this.pasang(t, 'sebelum'); throw e; }
    this.hitung();
    const t = this.tutupRekam();
    if (t) this.dorong({ tambalan: t });
    return catatan;
  }
  private tutupRekam(): Tambalan | null {
    const r = this.rekam, m = this.rekamMeta; this.rekam = null; this.rekamMeta = null; if (!r || !m || (!r.size && !m.size)) return null;
    const cari = (id: number): LembarKerja => this.mesin.lembar.find((x) => x.id === id)!;
    return { sel: [...r.values()].map((x) => ({ lembar: cari(x.id).nama, q: x.q, sebelum: x.sebelum, sesudah: potret(cari(x.id).sel.get(x.q)) })), meta: [...m].map(([id, sebelum]) => ({ lembar: cari(id).nama, sebelum, sesudah: cari(id).meta })) };
  }
  private lewatBuku(f: () => string | undefined): string | undefined {
    const sebelum = this.keBuku(); let c: string | undefined;
    try { c = f(); } catch (e) { this.muat(sebelum); throw e; }
    this.mesin.pasangUlang(); this.hitung();
    this.dorong({ buku: { sebelum, sesudah: this.keBuku() } }); return c;
  }
  private muat(j: BukuJSON): void {
    const jam = this.mesin.jam, m = Mesin.dari(j); m.jam = jam; m.hitung(); this.mesin = m; this.aktif = Math.min(j.aktif, m.lembar.length - 1);
    if (!m.cariLembar(this.pilihan.lembar)) this.pilihan = { lembar: this.lembar.nama, di: 'A1', area: 'A1' };
  }
  private pasang(t: Tambalan, arah: 'sebelum' | 'sesudah'): void {
    let tabelBerubah = false;
    for (const m of t.meta) { const l = this.cari(m.lembar); if (JSON.stringify(l.meta.tabel) !== JSON.stringify(m[arah].tabel)) tabelBerubah = true; l.meta = m[arah]; }
    for (const s of t.sel) { const l = this.cari(s.lembar), p = s[arah]; this.mesin.atur(l, barisDari(s.q), kolomDari(s.q), p === null ? { v: null, g: undefined } : { v: p.v, g: p.g, ...(p.f === undefined ? {} : { f: p.f }) }); }
    if (tabelBerubah) this.mesin.pasangUlang();
    this.hitung();
  }
  private urung(): boolean { const l = this.mundur.pop(); if (!l) return false; if ('buku' in l) this.muat(l.buku.sebelum); else this.pasang(l.tambalan, 'sebelum'); this.maju.push(l); return true; }
  private ulang(): boolean { const l = this.maju.pop(); if (!l) return false; if ('buku' in l) this.muat(l.buku.sesudah); else this.pasang(l.tambalan, 'sesudah'); this.mundur.push(l); return true; }

  // ---------- alat tulis ----------
  private catat(l: LembarKerja, b: number, k: number): void { if (!this.rekam) return; const q = kunciSel(b, k), n = `${l.id}:${q}`; if (!this.rekam.has(n)) this.rekam.set(n, { id: l.id, q, sebelum: potret(l.sel.get(q)) }); }
  tulis(l: LembarKerja, b: number, k: number, isi: { v?: Nilai; f?: string; g?: Gaya | undefined }): void { if (b < 0 || k < 0 || b >= MAKS_BARIS || k >= MAKS_KOLOM) throw new Ditolak('Tujuan berada di luar lembar.'); this.catat(l, b, k); this.mesin.atur(l, b, k, isi); }
  gaya(l: LembarKerja, b: number, k: number, g: Gaya | undefined): void { this.catat(l, b, k); this.mesin.aturGaya(l, b, k, g); }
  meta(l: LembarKerja, ubah: Partial<MetaLembar>): void { if (this.rekamMeta && !this.rekamMeta.has(l.id)) this.rekamMeta.set(l.id, l.meta); l.meta = { ...l.meta, ...ubah }; }
  private segarkanTampilan(l: LembarKerja): void { l.meta = { ...l.meta, barisSembunyi: hitungBarisSembunyi(l) }; }
  private isiSel(l: LembarKerja, b: number, k: number, ketik: string, lokal: boolean): string | undefined {
    const j = l.tumpah.get(kunciSel(b, k));
    if (j !== undefined && ketik === '') throw new Ditolak(`Sel ini bagian dari hasil rumus di ${alamat(barisDari(j), kolomDari(j))}. Ubah atau hapus rumusnya di sana.`);
    const g = l.sel.get(kunciSel(b, k))?.g; const h = bacaMasukan(ketik, lokal ? this.regional : KANONIK, g?.fmt);
    if (h.f !== undefined) urai(h.f);
    const p = periksaValidasi(this.mesin, l, b, k, h); if (p) throw new Ditolak(p);
    const isi: { v?: Nilai; f?: string; g?: Gaya | undefined } = h.f !== undefined ? { f: h.f } : { v: h.v ?? null };
    if (h.fmt && !g?.fmt) isi.g = { ...g, fmt: h.fmt };
    this.tulis(l, b, k, isi); return h.catatan;
  }

  private kerjakan(a: Aksi, l: LembarKerja): string | undefined {
    switch (a.t) {
      case 'imporBuku': {
        if (!a.buku.lembar.length) throw new Ditolak('Buku ini tidak memiliki lembar.');
        this.muat(a.buku);
        this.pilihan = { lembar: this.lembar.nama, di: 'A1', area: 'A1' };
        return;
      }
      case 'pilih': { const r = wajibArea(a.di), t = uraiAlamat(a.di.split(':')[0]!) ?? { b: r.b1, k: r.k1 }; this.pilihan = { lembar: l.nama, di: alamat(t.b, t.k), area: namaArea(r) }; return; }
      case 'isi': { const t = this.titikAktif(l, a.di); const c = this.isiSel(l, t.b, t.k, a.ketik, a.lokal ?? false); this.perluasTabel(l, t.b, t.k); return c; }
      case 'isiBanyak': { const t = wajibTitik(a.di); let c: string | undefined; a.baris.forEach((r, i) => r.forEach((s, j) => { c = this.isiSel(l, t.b + i, t.k + j, s, a.lokal ?? false) ?? c; })); a.baris.forEach((_, i) => this.perluasTabel(l, t.b + i, t.k)); return c; }
      case 'hapusIsi': { this.tiapIsi(l, wajibArea(a.di), (b, k) => this.tulis(l, b, k, { v: null })); return; }
      case 'salin': case 'potong': return this.salin(l, a);
      case 'isiOtomatis': return this.isiOtomatis(l, wajibArea(a.dari), wajibArea(a.ke));
      case 'format': { const r = wajibArea(a.di); this.tiap(l, r, (b, k) => { const s = l.sel.get(kunciSel(b, k)); const g: Gaya = { ...s?.g }; for (const [n, v] of Object.entries(a.gaya) as [keyof Gaya, never][]) { if (n === 'batas') { g.batas = { ...g.batas, ...(v as Gaya['batas']) }; } else if (v === undefined || v === false || v === '') delete g[n]; else g[n] = v; } this.gaya(l, b, k, Object.keys(g).length ? g : undefined); }); return; }
      case 'hapusFormat': this.tiapIsi(l, wajibArea(a.di), (b, k) => this.gaya(l, b, k, undefined), true); return;
      case 'lebarKolom': { const [x, y] = a.kolom.split(':'); const w = { ...l.meta.lebar }; for (let k = indeksKolom(x!); k <= indeksKolom(y ?? x!); k++) w[k] = Math.round(Math.max(24, Math.min(600, a.px))); this.meta(l, { lebar: w }); return; }
      case 'tinggiBaris': this.meta(l, { tinggi: { ...l.meta.tinggi, [a.baris - 1]: Math.round(Math.max(16, Math.min(400, a.px))) } }); return;
      case 'sisipBaris': case 'hapusBaris': case 'sisipKolom': case 'hapusKolom': { const baris = a.t === 'sisipBaris' || a.t === 'hapusBaris'; this.ubahStruktur(l, { sumbu: baris ? 'baris' : 'kolom', jenis: a.t.startsWith('sisip') ? 'sisip' : 'hapus', di: typeof a.di === 'number' ? a.di - 1 : indeksKolom(a.di), banyak: a.banyak ?? 1 }); return; }
      case 'gabung': { const r = wajibArea(a.di); if (r.b1 === r.b2 && r.k1 === r.k2) throw new Ditolak('Pilih minimal dua sel untuk digabung.'); if (l.meta.tabel.some((t) => beririsan(wajibArea(t.area), r))) throw new Ditolak('Sel di dalam tabel tidak bisa digabung.'); this.tiapIsi(l, r, (b, k) => { if (b !== r.b1 || k !== r.k1) this.tulis(l, b, k, { v: null }); }); this.meta(l, { gabung: [...l.meta.gabung.filter((g) => !beririsan(wajibArea(g), r)), namaArea(r)] }); return; }
      case 'pisah': { const r = wajibArea(a.di); this.meta(l, { gabung: l.meta.gabung.filter((g) => !beririsan(wajibArea(g), r)) }); return; }
      case 'beku': { const t = wajibTitik(a.di); this.meta(l, { beku: { b: t.b, k: t.k } }); return; }
      case 'lembarBaru': { this.namaLembarSah(a.nama); this.mesin.tambahLembar(a.nama); this.aktif = this.mesin.lembar.length - 1; this.pilihan = { lembar: a.nama, di: 'A1', area: 'A1' }; return; }
      case 'lembarAktif': { const t = this.cari(a.nama); this.aktif = this.mesin.lembar.indexOf(t); if (this.pilihan.lembar !== t.nama) this.pilihan = { lembar: t.nama, di: 'A1', area: 'A1' }; return; }
      case 'lembarNama': { const t = this.cari(a.dari); if (a.nama.toLowerCase() !== a.dari.toLowerCase()) this.namaLembarSah(a.nama); const lama = t.nama; for (const x of this.mesin.lembar) { for (const s of x.sel.values()) if (s.f !== undefined) { s.f = gantiNamaLembar(s.f, lama, a.nama); delete s.ast; } x.meta = JSON.parse(JSON.stringify(x.meta), (kunci, v: unknown) => (typeof v === 'string' && ['sumber', 'nilai', 'kategori', 'rumus', 'a', 'b'].includes(kunci) && v.includes('!') ? gantiNamaLembar(v, lama, a.nama) : v)) as MetaLembar; } for (const [n, f] of this.mesin.nama) this.mesin.nama.set(n, gantiNamaLembar(f, lama, a.nama)); t.nama = a.nama; if (this.pilihan.lembar === lama) this.pilihan = { ...this.pilihan, lembar: a.nama }; return; }
      case 'lembarHapus': { const t = this.cari(a.nama); if (this.mesin.lembar.length === 1) throw new Ditolak('Buku kerja harus punya minimal satu lembar.'); const i = this.mesin.lembar.indexOf(t); this.mesin.lembar.splice(i, 1); this.aktif = Math.max(0, Math.min(this.aktif, this.mesin.lembar.length - 1)); this.pilihan = { lembar: this.lembar.nama, di: 'A1', area: 'A1' }; return; }
      case 'urut': this.urut(l, a); return;
      case 'filter': { const r = wajibArea(a.di); this.meta(l, { filter: { area: namaArea(r), syarat: a.syarat } }); this.segarkanTampilan(l); return; }
      case 'filterReset': if (l.meta.filter) this.meta(l, { filter: { ...l.meta.filter, syarat: {} } }); this.segarkanTampilan(l); return;
      case 'filterMati': this.meta(l, { filter: null }); this.segarkanTampilan(l); return;
      case 'tabel': { const r = wajibArea(a.di); if (r.b1 === r.b2) throw new Ditolak('Tabel butuh baris judul dan minimal satu baris data.'); if (!/^[A-Za-z_][\w.]*$/.test(a.nama) || uraiArea(a.nama)) throw new Ditolak('Nama tabel diawali huruf, tanpa spasi, dan tidak mirip alamat sel.'); if (this.mesin.cariTabel(a.nama)) throw new Ditolak(`Nama tabel “${a.nama}” sudah dipakai.`); if (l.meta.tabel.some((t) => beririsan(wajibArea(t.area), r))) throw new Ditolak('Area ini sudah menjadi bagian tabel lain.'); const kepala = new Set<string>(); for (let k = r.k1; k <= r.k2; k++) { let s = keTeks(l.nilai(r.b1, k)).trim() || `Kolom${k - r.k1 + 1}`; const d = s; for (let i = 2; kepala.has(s.toLowerCase()); i++) s = d + i; kepala.add(s.toLowerCase()); if (keTeks(l.nilai(r.b1, k)) !== s) this.tulis(l, r.b1, k, { v: s }); } this.meta(l, { tabel: [...l.meta.tabel, { nama: a.nama, area: namaArea(r) }] }); this.mesin.pasangUlang(); return; }
      case 'tabelTotal': { const t = l.meta.tabel.find((x) => x.nama.toLowerCase() === a.nama.toLowerCase()); if (!t) throw new Ditolak('Tabel tidak ditemukan.'); if (!!t.total === a.aktif) return; const r = wajibArea(t.area); if (a.aktif) { for (let k = r.k1; k <= r.k2; k++) if (l.nilai(r.b2 + 1, k) !== null) throw new Ditolak('Baris di bawah tabel harus kosong untuk baris total.'); const angka = typeof l.nilai(r.b2, r.k2) === 'number'; this.tulis(l, r.b2 + 1, r.k1, { v: 'Total' }); if (r.k2 > r.k1) this.tulis(l, r.b2 + 1, r.k2, { f: `=SUBTOTAL(${angka ? 109 : 103},${t.nama}[${keTeks(l.nilai(r.b1, r.k2))}])` }); r.b2++; } else { for (let k = r.k1; k <= r.k2; k++) this.tulis(l, r.b2, k, { v: null }); r.b2--; } this.meta(l, { tabel: l.meta.tabel.map((x) => (x === t ? { nama: t.nama, area: namaArea(r), ...(a.aktif ? { total: true } : {}) } : x)) }); this.mesin.pasangUlang(); return; }
      case 'tabelLepas': this.meta(l, { tabel: l.meta.tabel.filter((t) => t.nama.toLowerCase() !== a.nama.toLowerCase()) }); this.mesin.pasangUlang(); return;
      case 'validasi': { const r = wajibArea(a.aturan.di); this.meta(l, { validasi: [...l.meta.validasi.filter((v) => namaArea(wajibArea(v.di)) !== namaArea(r)), a.aturan] }); return; }
      case 'hapusValidasi': { const r = wajibArea(a.di); this.meta(l, { validasi: l.meta.validasi.filter((v) => !beririsan(wajibArea(v.di), r)) }); return; }
      case 'formatBersyarat': if (a.aturan.aturan.jenis === 'rumus') urai(a.aturan.aturan.rumus); this.meta(l, { cf: [...l.meta.cf, a.aturan] }); return;
      case 'hapusFormatBersyarat': { const r = a.di ? wajibArea(a.di) : null; this.meta(l, { cf: r ? l.meta.cf.filter((c) => !beririsan(wajibArea(c.di), r)) : [] }); return; }
      case 'namai': if (!/^[A-Za-z_][\w.]*$/.test(a.nama) || uraiArea(a.nama)) throw new Ditolak('Nama diawali huruf, tanpa spasi, dan tidak mirip alamat sel.'); urai(a.rumus); this.mesin.nama.set(a.nama.toLowerCase(), a.rumus); return;
      case 'pivot': {
        if (this.mesin.lembar.some((x) => x.meta.pivot.some((p) => p.id === a.pivot.id))) throw new Ditolak('ID pivot sudah dipakai.');
        this.meta(l, { pivot: [...l.meta.pivot, { ...a.pivot, area: undefined, tembolok: undefined }] });
        segarkanPivot(this, l, a.pivot.id, Ditolak);
        return;
      }
      case 'pivotUbah': {
        this.meta(l, { pivot: l.meta.pivot.map((p) => p.id === a.id ? { ...p, ...a.ubah } : p) });
        if (a.ubah.sumber !== undefined) segarkanPivot(this, l, a.id, Ditolak);
        else tataPivot(this, l, a.id, Ditolak);
        return;
      }
      case 'pivotHapus': { const p = l.meta.pivot.find((x) => x.id === a.id); if (p?.area) this.tiapIsi(l, wajibArea(p.area), (b, k) => this.tulis(l, b, k, { v: null, g: undefined }), true); this.meta(l, { pivot: l.meta.pivot.filter((x) => x.id !== a.id) }); return; }
      case 'segarkan': for (const x of a.lembar !== undefined || a.id ? [l] : this.mesin.lembar) for (const p of x.meta.pivot) if (!a.id || p.id === a.id) segarkanPivot(this, x, p.id, Ditolak); return;
      case 'grafik': this.meta(l, { grafik: [...l.meta.grafik.filter((g) => g.id !== a.grafik.id), a.grafik] }); return;
      case 'grafikUbah': this.meta(l, { grafik: l.meta.grafik.map((g) => (g.id === a.id ? { ...g, ...a.ubah } : g)) }); return;
      case 'grafikHapus': this.meta(l, { grafik: l.meta.grafik.filter((g) => g.id !== a.id) }); return;
      case 'slicer': this.meta(l, { slicer: [...l.meta.slicer.filter((s) => s.id !== a.slicer.id), a.slicer] }); this.terapkanSlicer(a.slicer.id); return;
      case 'slicerPilih': this.meta(l, { slicer: l.meta.slicer.map((s) => (s.id === a.id ? { ...s, pilih: a.pilih } : s)) }); this.terapkanSlicer(a.id); return;
      case 'slicerHapus': { const s = l.meta.slicer.find((x) => x.id === a.id); if (s) { this.meta(l, { slicer: l.meta.slicer.map((x) => (x === s ? { ...x, pilih: null } : x)) }); this.terapkanSlicer(a.id); this.meta(l, { slicer: l.meta.slicer.filter((x) => x.id !== a.id) }); } return; }
      case 'cariGanti': { const r = a.di ? wajibArea(a.di) : l.terpakai(); const re = new RegExp(a.cari.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), a.persis ? 'g' : 'gi'); let n = 0; this.tiapIsi(l, r, (b, k) => { const s = l.sel.get(kunciSel(b, k))!; if (s.f !== undefined || typeof s.v !== 'string') return; const t = s.v.replace(re, () => a.ganti); if (t !== s.v) { n++; this.tulis(l, b, k, { v: t }); } }); return `${n} sel diganti`; }
      default: return;
    }
  }
  private titikAktif(l: LembarKerja, a: string): { b: number; k: number } { const t = wajibTitik(a); const g = l.meta.gabung.map(wajibArea).find((r) => didalam(r, t.b, t.k)); return g ? { b: g.b1, k: g.k1 } : t; }
  private namaLembarSah(n: string): void { if (!n.trim() || n.length > 31 || /[\\/?*[\]:]/.test(n) || n.startsWith("'") || n.endsWith("'")) throw new Ditolak('Nama lembar 1–31 karakter tanpa \\ / ? * [ ] :'); if (this.mesin.cariLembar(n)) throw new Ditolak(`Nama lembar “${n}” sudah dipakai.`); }
  private tiap(l: LembarKerja, r: Area, f: (b: number, k: number) => void): void { const b2 = r.b2 === MAKS_BARIS - 1 ? Math.max(l.maksB, r.b1, 99) : r.b2, k2 = r.k2 === MAKS_KOLOM - 1 ? Math.max(l.maksK, r.k1, 25) : r.k2; if ((b2 - r.b1 + 1) * (k2 - r.k1 + 1) > 500_000) throw new Ditolak('Area terlalu besar untuk sekali jalan.'); for (let b = r.b1; b <= b2; b++) for (let k = r.k1; k <= k2; k++) f(b, k); }
  private tiapIsi(l: LembarKerja, r: Area, f: (b: number, k: number) => void, gaya = false): void { for (const [q, s] of [...l.sel]) { const b = barisDari(q), k = kolomDari(q); if (didalam(r, b, k) && (s.f !== undefined || s.v !== null || (gaya && s.g))) f(b, k); } }

  private salin(l: LembarKerja, a: Extract<Aksi, { t: 'salin' | 'potong' }>): undefined {
    const s = wajibArea(a.dari), t0 = wajibArea(a.ke), T = a.lembarTujuan === undefined ? l : this.cari(a.lembarTujuan); const B = s.b2 - s.b1 + 1, K = s.k2 - s.k1 + 1;
    if (B * K > 200_000) throw new Ditolak('Area salinan terlalu besar.');
    const data: Potret[][] = []; for (let b = s.b1; b <= s.b2; b++) { const r: Potret[] = []; for (let k = s.k1; k <= s.k2; k++) { const x = potret(l.sel.get(kunciSel(b, k))); r.push(x ?? (l.nilai(b, k) === null ? null : { v: l.nilai(b, k) })); if (x && x.v === null) x.v = l.nilai(b, k); } data.push(r); }
    const potong = a.t === 'potong'; const tb = t0.b2 - t0.b1 + 1, tk = t0.k2 - t0.k1 + 1; const nb = !potong && tb % B === 0 ? tb / B : 1, nk = !potong && tk % K === 0 ? tk / K : 1;
    if (potong) this.tiapIsi(l, s, (b, k) => this.tulis(l, b, k, { v: null, g: undefined }), true);
    const mode = a.t === 'salin' ? a.hanya : undefined;
    for (let i = 0; i < nb * B; i++) for (let j = 0; j < nk * K; j++) {
      const x = data[i % B]![j % K]!, b = t0.b1 + i, k = t0.k1 + j; const lama = T.sel.get(kunciSel(b, k));
      if (mode === 'format') { this.gaya(T, b, k, x?.g); continue; }
      const g = mode ? lama?.g : x?.g;
      if (!x) { if (lama) this.tulis(T, b, k, { v: null, g }); continue; }
      if (x.f !== undefined && mode !== 'nilai') this.tulis(T, b, k, { f: potong ? x.f : geserRumus(x.f, b - (s.b1 + (i % B)), k - (s.k1 + (j % K))), g }); else this.tulis(T, b, k, { v: x.v, g });
    }
    this.perluasTabel(T, t0.b1, t0.k1); this.pilihan = { lembar: T.nama, di: alamat(t0.b1, t0.k1), area: namaArea({ b1: t0.b1, k1: t0.k1, b2: t0.b1 + nb * B - 1, k2: t0.k1 + nk * K - 1 }) };
    return undefined;
  }
  /** Rumus digeser; deret angka/tanggal (≥2 contoh berselisih tetap, atau 1 tanggal, atau teks berakhiran angka) diteruskan; lainnya disalin berulang. */
  private isiOtomatis(l: LembarKerja, s: Area, t: Area): undefined {
    const tegak = t.k1 === s.k1 && t.k2 === s.k2; if (!tegak && !(t.b1 === s.b1 && t.b2 === s.b2)) throw new Ditolak('Tarik gagang isi ke satu arah saja.');
    const n = tegak ? s.b2 - s.b1 + 1 : s.k2 - s.k1 + 1; const jalur = tegak ? [s.k1, s.k2] : [s.b1, s.b2]; const mulai = tegak ? s.b1 : s.k1, dari = tegak ? t.b1 : t.k1, sampai = tegak ? t.b2 : t.k2;
    for (let c = jalur[0]!; c <= jalur[1]!; c++) {
      const pos = (i: number): [number, number] => (tegak ? [i, c] : [c, i]);
      const src = Array.from({ length: n }, (_, i) => { const [b, k] = pos(mulai + i); return potret(l.sel.get(kunciSel(b, k))); });
      const angka = src.every((x) => x && x.f === undefined && typeof x.v === 'number') ? src.map((x) => x!.v as number) : null;
      const tanggal = angka && /[ymd]/i.test((src[0]!.g?.fmt ?? '').replace(/"[^"]*"/g, ''));
      let langkah: number | null = null; if (angka && n >= 2) { const d = angka[1]! - angka[0]!; langkah = angka.every((x, i) => i === 0 || Math.abs(x - angka[i - 1]! - d) < 1e-9) ? d : null; } else if (tanggal) langkah = 1;
      const teks = n === 1 && src[0] && src[0].f === undefined && typeof src[0].v === 'string' ? /^([^]*?)(\d+)$/.exec(src[0].v) : null;
      for (let i = dari; i <= sampai; i++) {
        if (i >= mulai && i < mulai + n) continue; const j = i - mulai, x = src[((j % n) + n) % n]!; const [b, k] = pos(i);
        if (!x) { this.tulis(l, b, k, { v: null, g: undefined }); continue; }
        if (x.f !== undefined) { const [b0, k0] = pos(mulai + (((j % n) + n) % n)); this.tulis(l, b, k, { f: geserRumus(x.f, b - b0, k - k0), g: x.g }); }
        else if (langkah !== null) this.tulis(l, b, k, { v: Number((angka![0]! + langkah * j).toPrecision(15)), g: x.g });
        else if (teks) { const m = Number(teks[2]) + j; this.tulis(l, b, k, { v: m < 0 ? x.v : teks[1] + String(m).padStart(teks[2]!.startsWith('0') ? teks[2]!.length : 0, '0'), g: x.g }); }
        else this.tulis(l, b, k, { v: x.v, g: x.g });
      }
    }
    return undefined;
  }
  private urut(l: LembarKerja, a: Extract<Aksi, { t: 'urut' }>): void {
    const r = wajibArea(a.di); if (!a.kunci.length) throw new Ditolak('Pilih minimal satu kolom pengurutan.'); if (r.b2 === MAKS_BARIS - 1) r.b2 = l.terpakai().b2;
    const awal = r.b1 + (a.kepala ? 1 : 0); if (l.meta.gabung.some((g) => beririsan(wajibArea(g), r))) throw new Ditolak('Area berisi sel gabungan. Pisahkan dulu sebelum mengurutkan.');
    const kol = a.kunci.map((x) => ({ k: indeksKolom(x.kolom), a: x.arah === 'naik' ? 1 : -1 })); if (kol.some((x) => x.k < r.k1 || x.k > r.k2)) throw new Ditolak('Kolom pengurutan harus berada di dalam area terpilih.');
    const baris = []; for (let b = awal; b <= r.b2; b++) baris.push({ b, kunci: kol.map((x) => l.nilai(b, x.k)), isi: Array.from({ length: r.k2 - r.k1 + 1 }, (_, i) => potret(l.sel.get(kunciSel(b, r.k1 + i)))) });
    const jadi = [...baris].sort((x, y) => { for (let i = 0; i < kol.length; i++) { const s = bandingUrut(x.kunci[i]!, y.kunci[i]!, kol[i]!.a); if (s) return s; } return x.b - y.b; });
    jadi.forEach((x, i) => { const b = awal + i; if (x.b === b) return; x.isi.forEach((s, j) => this.tulis(l, b, r.k1 + j, s ? (s.f !== undefined ? { f: geserRumus(s.f, b - x.b, 0), g: s.g } : { v: s.v, g: s.g }) : { v: null, g: undefined })); });
  }
  /** Baris baru tepat di bawah tabel ikut masuk; rumus kolom diteruskan. */
  private perluasTabel(l: LembarKerja, b: number, k: number): void {
    for (const t of l.meta.tabel) {
      const r = wajibArea(t.area); if (t.total || b !== r.b2 + 1 || k < r.k1 || k > r.k2 || l.nilai(b, k) === null) continue;
      this.meta(l, { tabel: l.meta.tabel.map((x) => (x === t ? { ...t, area: namaArea({ ...r, b2: b }) } : x)) });
      for (let j = r.k1; j <= r.k2; j++) { const atas = potret(l.sel.get(kunciSel(r.b2, j))), s = l.sel.get(kunciSel(b, j)); if (atas?.f !== undefined && r.b2 > r.b1 && !(s && (s.f !== undefined || s.v !== null))) this.tulis(l, b, j, { f: geserRumus(atas.f, 1, 0), g: atas.g }); else if (atas?.g && !s?.g) this.gaya(l, b, j, atas.g); }
      this.mesin.pasangUlang(); return;
    }
  }
  private ubahStruktur(l: LembarKerja, u: UbahStruktur): void {
    if (u.banyak < 1 || u.banyak > 10000) throw new Ditolak('Jumlah baris atau kolom tidak sesuai.');
    const brs = u.sumbu === 'baris', maks = brs ? MAKS_BARIS : MAKS_KOLOM; const isi = [...l.sel]; l.sel.clear();
    for (const [q, s] of isi) { const b = barisDari(q), k = kolomDari(q), g = geserSumbu(brs ? b : k, brs ? b : k, u, maks); if (g) l.sel.set(brs ? kunciSel(g[0], k) : kunciSel(b, g[0]), s); }
    for (const x of this.mesin.lembar) for (const s of x.sel.values()) if (s.f !== undefined) { const f = sesuaikanStruktur(s.f, x.nama, l.nama, u); if (f !== s.f) { s.f = f; delete s.ast; } }
    for (const [n, f] of this.mesin.nama) this.mesin.nama.set(n, sesuaikanStruktur(f, '', l.nama, u));
    const geserPeta = (m: Record<number, number>, ya: boolean): Record<number, number> => (ya ? Object.fromEntries(Object.entries(m).flatMap(([i, v]) => { const g = geserSumbu(Number(i), Number(i), u, maks); return g ? [[g[0], v]] : []; })) : m);
    const da = <T extends { di: string }>(x: T[]): T[] => x.flatMap((y) => { const g = geserNamaArea(y.di, u); return g ? [{ ...y, di: g }] : []; });
    const rm = (f: string): string => sesuaikanStruktur(f, l.nama, l.nama, u); const m = l.meta; const fa = m.filter && geserNamaArea(m.filter.area, u);
    l.meta = { ...m, lebar: geserPeta(m.lebar, !brs), tinggi: geserPeta(m.tinggi, brs), barisSembunyi: brs ? m.barisSembunyi.flatMap((i) => geserSumbu(i, i, u, maks)?.[0] ?? []) : m.barisSembunyi, gabung: m.gabung.flatMap((g) => geserNamaArea(g, u) ?? []), tabel: m.tabel.flatMap((t) => { const g = geserNamaArea(t.area, u); return g ? [{ ...t, area: g }] : []; }), validasi: da(m.validasi).map((v) => ({ ...v, a: v.a.startsWith('=') ? rm(v.a) : v.a, ...(v.b?.startsWith('=') ? { b: rm(v.b) } : {}) })), cf: da(m.cf).map((c) => (c.aturan.jenis === 'rumus' ? { ...c, aturan: { ...c.aturan, rumus: rm(c.aturan.rumus) } } : c)), grafik: da(m.grafik), slicer: da(m.slicer), pivot: da(m.pivot), filter: m.filter && fa ? { area: fa, syarat: brs ? m.filter.syarat : Object.fromEntries(Object.entries(m.filter.syarat).flatMap(([h, s]) => { const g = geserSumbu(indeksKolom(h), indeksKolom(h), u, maks); return g ? [[hurufKolom(g[0]), s]] : []; })) } : null };
    const luar = (s: string): string => (/[!]|^\$?[A-Z]+\$?\d/.test(s) ? sesuaikanStruktur(s, l.nama, l.nama, u) : s);
    for (const x of this.mesin.lembar) x.meta = { ...x.meta, grafik: x.meta.grafik.map((g) => ({ ...g, kategori: x === l || g.kategori.includes('!') ? luar(g.kategori) : g.kategori, seri: g.seri.map((s) => ({ ...s, nilai: x === l || s.nilai.includes('!') ? luar(s.nilai) : s.nilai })) })), pivot: x.meta.pivot.map((p) => ({ ...p, sumber: x === l || p.sumber.includes('!') ? luar(p.sumber) : p.sumber })) };
    l.rapatkan();
  }
  private terapkanSlicer(id: string): void {
    for (const l of this.mesin.lembar) for (const s of l.meta.slicer) if (s.id === id) for (const x of this.mesin.lembar) {
      for (const p of x.meta.pivot) if (s.pivot.includes(p.id)) { const saring = { ...p.saring }; if (s.pilih) saring[s.bidang] = s.pilih; else delete saring[s.bidang]; this.meta(x, { pivot: x.meta.pivot.map((y) => (y.id === p.id ? { ...y, saring } : y)) }); tataPivot(this, x, p.id, Ditolak); }
      const t = s.tabel ? x.meta.tabel.find((y) => y.nama === s.tabel) : undefined;
      if (t) { const r = wajibArea(t.area); let k = -1; for (let j = r.k1; j <= r.k2; j++) if (keTeks(x.nilai(r.b1, j)) === s.bidang) k = j; if (k >= 0) { const syarat = { ...(x.meta.filter?.area === t.area ? x.meta.filter.syarat : {}) }; if (s.pilih) syarat[hurufKolom(k)] = { jenis: 'daftar', nilai: s.pilih }; else delete syarat[hurufKolom(k)]; this.meta(x, { filter: { area: t.area, syarat } }); this.segarkanTampilan(x); } }
    }
  }
}
const STRUKTUR = new Set<Aksi['t']>(['sisipBaris', 'hapusBaris', 'sisipKolom', 'hapusKolom', 'lembarBaru', 'lembarNama', 'lembarHapus', 'namai', 'imporBuku']);
function potret(s: Sel | undefined): Potret { if (!s) return null; const p: Exclude<Potret, null> = { v: s.f !== undefined ? null : s.v }; if (s.f !== undefined) p.f = s.f; if (s.g) p.g = s.g; return p; }

/** Pembuat buku ringkas untuk konten: `{ Kios: { A1: 'Barang', B2: 8000, B3: '=B2*2' } }` */
export type SpekLembar = Record<string, string | number | boolean | null | { v?: string | number | boolean | null; f?: string; g?: Gaya }>;
export function bukuDari(l: Record<string, SpekLembar>, meta: Record<string, Partial<MetaLembar>> = {}): BukuJSON {
  const sel = (x: Exclude<SpekLembar[string], null>): SelJSON => {
    if (typeof x !== 'object') return typeof x === 'string' && x.startsWith('=') ? { f: x } : { v: x };
    const o: SelJSON = {}; if (x.v !== undefined && x.v !== null) o.v = x.v; if (x.f) o.f = x.f; if (x.g) o.g = x.g; return o;
  };
  return { versi: 1, aktif: 0, lembar: Object.entries(l).map(([nama, isi]) => { const s: Record<string, SelJSON> = {}; for (const [a, x] of Object.entries(isi)) if (x !== null) s[a] = sel(x); return { nama, sel: s, ...(meta[nama] ? { meta: meta[nama] } : {}) }; }) };
}
