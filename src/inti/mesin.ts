import { alamat, beririsan, didalam, MAKS_BARIS, MAKS_KOLOM, type Area } from './alamat';
import { apakahGalat, bandingkan, dariJSON, galat, keAngka, keJSON, keTeks, type Larik, type Nilai } from './nilai';
import { metaKosong, type BukuJSON, type Gaya, type LembarJSON, type MetaLembar, type SelJSON, type Tabel } from './model';
import { SalahRumus, telusuri, urai, type Simpul } from './pengurai';
import type { RefMentah } from './leksikal';
import { FUNGSI, FungsiLambda, Rujukan, type Hasil, type Konteks, type Lingkup } from './fungsi/daftar';
import './fungsi/dasar';

const KB = MAKS_KOLOM, KL = MAKS_KOLOM * MAKS_BARIS;
export const kunciSel = (b: number, k: number): number => b * KB + k;
export const barisDari = (q: number): number => Math.floor(q / KB);
export const kolomDari = (q: number): number => q % KB;

export interface Sel { /** nilai konstan atau hasil hitung */ v: Nilai; f?: string; ast?: Simpul | null; g?: Gaya }
const LINGKUP0: Lingkup = new Map();

export class LembarKerja {
  readonly sel = new Map<number, Sel>();
  meta: MetaLembar = metaKosong();
  /** sel hasil tumpahan → kunci jangkar */ readonly tumpah = new Map<number, number>();
  readonly areaTumpah = new Map<number, Area>();
  readonly nilaiTumpah = new Map<number, Nilai>();
  maksB = 0; maksK = 0;
  constructor(readonly id: number, public nama: string) {}
  nilai(b: number, k: number): Nilai {
    const q = kunciSel(b, k), s = this.sel.get(q);
    if (s && (s.f !== undefined || s.v !== null)) return s.v;
    return this.nilaiTumpah.get(q) ?? null;
  }
  /** Area terpakai (minimal 1×1). */
  terpakai(): Area { this.rapatkan(); return { b1: 0, k1: 0, b2: this.maksB, k2: this.maksK }; }
  rapatkan(): void {
    let b = 0, k = 0;
    const lihat = (q: number): void => { b = Math.max(b, barisDari(q)); k = Math.max(k, kolomDari(q)); };
    for (const [q, s] of this.sel) if (s.f !== undefined || s.v !== null) lihat(q);
    for (const q of this.nilaiTumpah.keys()) lihat(q);
    this.maksB = b; this.maksK = k;
  }
}

export class KalkulasiTerlaluLama extends Error {
  constructor() { super('Perhitungan dihentikan karena terlalu lama. Kecilkan rentang rumus atau batalkan perubahan terakhir.'); this.name = 'KalkulasiTerlaluLama'; }
}

export class Mesin {
  readonly lembar: LembarKerja[] = [];
  /** nama terdefinisi (huruf kecil) → rumus kanonik */ readonly nama = new Map<string, string>();
  /** jam yang bisa diganti saat pengujian */ jam: () => Date = () => new Date();
  acak: () => number = Math.random;
  batasMs = 4000;
  /** naik setiap ada perubahan nilai */ versi = 0;
  private idBerikut = 1;
  private kotor = new Set<number>();
  private goyah = new Set<number>();
  private depSel = new Map<number, Set<number>>();
  private depArea = new Map<number, Map<string, { area: Area; oleh: Set<number> }>>();
  private asal = new Map<number, { sel: number[]; area: [number, string][] }>();
  private setProses = new Set<number>();
  private bersih = new Set<string>();
  private tembolok = new Map<string, Larik>();
  private tumpahBerubah: { lembar: LembarKerja; area: Area }[] = [];
  private tenggat = Infinity; private detak = 0;

  // ---------- struktur ----------
  tambahLembar(nama: string, posisi = this.lembar.length): LembarKerja { const l = new LembarKerja(this.idBerikut++, nama); this.lembar.splice(posisi, 0, l); return l; }
  cariLembar(nama: string): LembarKerja | undefined { const u = nama.toLowerCase(); return this.lembar.find((l) => l.nama.toLowerCase() === u); }
  private lembarId(id: number): LembarKerja | undefined { return this.lembar.find((l) => l.id === id); }
  cariTabel(nama: string): { lembar: LembarKerja; tabel: Tabel } | undefined {
    const u = nama.toLowerCase();
    for (const lembar of this.lembar) for (const tabel of lembar.meta.tabel) if (tabel.nama.toLowerCase() === u) return { lembar, tabel };
    return undefined;
  }

  /** Atur isi sel. `f` rumus kanonik. Memanggil `hitung()` tetap tugas pemanggil. */
  atur(l: LembarKerja, b: number, k: number, isi: { v?: Nilai; f?: string; g?: Gaya | undefined }): void {
    const q = kunciSel(b, k), g = l.id * KL + q, lama = l.sel.get(q);
    if (lama?.f !== undefined) { this.lepas(g); this.hapusTumpah(l, q); }
    const gaya = 'g' in isi ? isi.g : lama?.g;
    if (isi.f === undefined && (isi.v ?? null) === null && !gaya) l.sel.delete(q);
    else {
      const s: Sel = { v: isi.v ?? null };
      if (gaya) s.g = gaya;
      if (isi.f !== undefined) { s.f = isi.f; try { s.ast = urai(isi.f); this.pasang(l, g, s.ast); } catch (e) { s.ast = null; if (!(e instanceof SalahRumus)) throw e; } }
      l.sel.set(q, s);
      if (b > l.maksB) l.maksB = b;
      if (k > l.maksK) l.maksK = k;
    }
    this.tandai(l, b, k);
    if (isi.f !== undefined) this.kotor.add(g);
    // Jangkar yang areanya mencakup sel ini harus diperiksa ulang (muncul/hilangnya #SPILL!).
    for (const [j, a] of l.areaTumpah) if (didalam(a, b, k) && j !== q) this.kotorkan(l.id * KL + j);
    for (const j of this.terhalang) this.kotorkan(j);
  }
  aturGaya(l: LembarKerja, b: number, k: number, g: Gaya | undefined): void {
    const q = kunciSel(b, k), s = l.sel.get(q);
    if (s) { if (g) s.g = g; else delete s.g; if (!g && s.f === undefined && s.v === null) l.sel.delete(q); } else if (g) l.sel.set(q, { v: null, g });
  }
  private terhalang = new Set<number>();

  private pasang(l: LembarKerja, g: number, ast: Simpul): void {
    const sel: number[] = [], area: [number, string][] = [];
    const tambahArea = (t: LembarKerja, a: Area): void => {
      if ((a.b2 - a.b1 + 1) * (a.k2 - a.k1 + 1) <= 4) { for (let b = a.b1; b <= a.b2; b++) for (let k = a.k1; k <= a.k2; k++) { const q = t.id * KL + kunciSel(b, k); let s = this.depSel.get(q); if (!s) this.depSel.set(q, (s = new Set())); s.add(g); sel.push(q); } return; }
      const n = `${a.b1},${a.k1},${a.b2},${a.k2}`; let m = this.depArea.get(t.id); if (!m) this.depArea.set(t.id, (m = new Map()));
      let e = m.get(n); if (!e) m.set(n, (e = { area: a, oleh: new Set() })); e.oleh.add(g); area.push([t.id, n]);
    };
    telusuri(ast, (s) => {
      if (s.j === 'ref') { const r = this.keArea(s.r, l); if (r) tambahArea(r.lembar, r.area); }
      else if (s.j === 'tabel') {
        const t = this.areaTabelPenuh(s.tabel, l, g % KL), q = g % KL; if (!t) return;
        tambahArea(t.lembar, { ...t.area, b2: t.area.b1 }); // judul kolom ikut diamati
        const r = this.rujukTabel(s, l, barisDari(q), kolomDari(q)); if (r instanceof Rujukan) tambahArea(r.lembar, r.area);
      }
      else if (s.j === 'nama') { const f = this.nama.get(s.nama.toLowerCase()); if (f) try { telusuri(urai(f), (x) => { if (x.j === 'ref') { const r = this.keArea(x.r, l); if (r) tambahArea(r.lembar, r.area); } }); } catch { /* nama rusak → #NAME? saat dihitung */ } }
      else if ((s.j === 'fungsi' && (FUNGSI.get(s.nama)?.goyah || s.nama === 'OFFSET' || s.nama === 'INDIRECT' || s.nama === 'SUBTOTAL' || s.nama === 'AGGREGATE')) || (s.j === 'biner' && s.op === ':')) this.goyah.add(g); // rentang dinamis tidak punya pendahulu statis
    });
    this.asal.set(g, { sel, area });
  }
  private lepas(g: number): void {
    const a = this.asal.get(g);
    if (a) { for (const q of a.sel) { const s = this.depSel.get(q); s?.delete(g); if (s?.size === 0) this.depSel.delete(q); } for (const [id, n] of a.area) { const m = this.depArea.get(id), e = m?.get(n); e?.oleh.delete(g); if (e?.oleh.size === 0) m!.delete(n); } }
    this.asal.delete(g); this.goyah.delete(g); this.kotor.delete(g); this.terhalang.delete(g);
  }
  private hapusTumpah(l: LembarKerja, q: number): void {
    const a = l.areaTumpah.get(q); if (!a) return;
    for (let b = a.b1; b <= a.b2; b++) for (let k = a.k1; k <= a.k2; k++) { const s = kunciSel(b, k); if (l.tumpah.get(s) === q) { l.tumpah.delete(s); l.nilaiTumpah.delete(s); } }
    l.areaTumpah.delete(q); this.tumpahBerubah.push({ lembar: l, area: a });
  }

  // ---------- perambatan ----------
  private tandai(l: LembarKerja, b: number, k: number): void { this.rambat([l.id * KL + kunciSel(b, k)]); }
  private kotorkan(g: number): void { if (!this.kotor.has(g)) { this.kotor.add(g); this.rambat([g]); } }
  private rambat(antre: number[]): void {
    const lihatArea = new Map<number, { area: Area; oleh: Set<number> }[]>();
    while (antre.length) {
      const g = antre.pop()!;
      const tambah = (h: number): void => { if (!this.kotor.has(h)) { this.kotor.add(h); antre.push(h); const l = this.lembarId(Math.floor(h / KL)); const a = l?.areaTumpah.get(h % KL); if (l && a) for (let b = a.b1; b <= a.b2; b++) for (let k = a.k1; k <= a.k2; k++) { const q = kunciSel(b, k); if (q !== h % KL) antre.push(l.id * KL + q); } } };
      this.depSel.get(g)?.forEach(tambah);
      const id = Math.floor(g / KL), q = g % KL, b = barisDari(q), k = kolomDari(q);
      let da = lihatArea.get(id);
      if (!da) { da = [...(this.depArea.get(id)?.values() ?? [])]; lihatArea.set(id, da); }
      for (let i = da.length - 1; i >= 0; i--) if (didalam(da[i]!.area, b, k)) { da[i]!.oleh.forEach(tambah); da[i] = da.at(-1)!; da.pop(); }
    }
  }
  kotorkanSemua(): void { for (const l of this.lembar) for (const [q, s] of l.sel) if (s.f !== undefined) this.kotor.add(l.id * KL + q); }
  /** Bangun ulang seluruh dependensi; dipakai setelah struktur, nama, atau tabel berubah. */
  pasangUlang(): void {
    this.depSel.clear(); this.depArea.clear(); this.asal.clear(); this.goyah.clear(); this.kotor.clear(); this.terhalang.clear();
    for (const l of this.lembar) { l.tumpah.clear(); l.areaTumpah.clear(); l.nilaiTumpah.clear(); for (const [q, s] of l.sel) if (s.f !== undefined) { try { s.ast ??= urai(s.f); this.pasang(l, l.id * KL + q, s.ast); } catch { s.ast = null; } } }
    this.kotorkanSemua();
  }

  /** Hitung semua sel kotor. Melempar KalkulasiTerlaluLama bila melewati `batasMs`; sel tersisa tetap kotor. */
  hitung(): void {
    this.goyah.forEach((g) => this.kotorkan(g));
    this.tenggat = Date.now() + this.batasMs; this.detak = 0;
    this.bersih.clear(); this.tembolok.clear();
    try {
      for (let putaran = 0; putaran < 50 && (this.kotor.size || this.tumpahBerubah.length); putaran++) {
        for (const g of [...this.kotor]) if (this.kotor.has(g)) this.pastikan(g);
        const t = this.tumpahBerubah; this.tumpahBerubah = [];
        if (t.length) { this.bersih.clear(); this.tembolok.clear(); }
        for (const { lembar, area } of t) this.rambat(selArea(lembar, area));
      }
    } finally { this.setProses.clear(); this.bersih.clear(); this.tembolok.clear(); this.versi++; }
  }
  get tertunda(): number { return this.kotor.size; }

  /** Tarjan iteratif. Jangan lepaskan satu siklus sebelum seluruh komponen
   * selesai, sebab cabang berikutnya bisa kembali ke simpul siklus itu. */
  private pastikan(g0: number): void {
    const tumpukan: { g: number; dep: number[]; awal: number; rendah: number; sendiri: boolean }[] = [];
    const aktif: number[] = [], nomor = new Map<number, number>();
    const masuk = (g: number): void => {
      const awal = aktif.length;
      this.setProses.add(g);
      nomor.set(g, awal);
      aktif.push(g);
      tumpukan.push({ g, dep: this.pendahuluKotor(g), awal, rendah: awal, sendiri: false });
    };
    masuk(g0);
    while (tumpukan.length) {
      const f = tumpukan.at(-1)!;
      const d = f.dep.pop();
      if (d !== undefined) {
        if (!this.kotor.has(d)) continue;
        const n = nomor.get(d);
        if (n !== undefined) {
          f.rendah = Math.min(f.rendah, n);
          if (d === f.g) f.sendiri = true;
        } else if (!this.setProses.has(d)) masuk(d);
        continue;
      }
      tumpukan.pop();
      const induk = tumpukan.at(-1);
      if (induk) induk.rendah = Math.min(induk.rendah, f.rendah);
      if (f.rendah !== f.awal) continue;
      if (f.sendiri || aktif.length > f.awal + 1) this.tandaiSiklus(aktif.slice(f.awal));
      else this.evaluasi(f.g);
      while (aktif.length > f.awal) {
        const g = aktif.pop()!;
        nomor.delete(g);
        this.setProses.delete(g);
      }
    }
  }
  private tandaiSiklus(lingkar: number[]): void {
    const rinci = lingkar.sort((a, b) => a - b).slice(0, 12).map((g) => {
      const l = this.lembarId(Math.floor(g / KL));
      return (this.lembar.length > 1 ? l!.nama + '!' : '') + alamat(barisDari(g % KL), kolomDari(g % KL));
    }).join(', ');
    const pesan = `Rumus memutar ke dirinya sendiri. Sel yang terlibat: ${rinci}${lingkar.length > 12 ? ', …' : ''}.`;
    for (const g of lingkar) {
      const l = this.lembarId(Math.floor(g / KL))!, q = g % KL;
      this.hapusTumpah(l, q);
      this.terhalang.delete(g);
      l.sel.get(q)!.v = galat('#SIKLUS!', pesan);
      this.kotor.delete(g);
    }
  }
  private pendahuluKotor(g: number): number[] {
    const a = this.asal.get(g), out: number[] = [];
    if (!a) return out;
    const cek = (id: number, q: number): void => { const h = id * KL + q; if (this.kotor.has(h)) out.push(h); else { const l = this.lembarId(id); const j = l?.tumpah.get(q); if (j !== undefined && this.kotor.has(id * KL + j)) out.push(id * KL + j); } };
    for (const h of a.sel) cek(Math.floor(h / KL), h % KL);
    for (const [id, n] of a.area) {
      const c = `${id}:${n}`; if (this.bersih.has(c)) continue;
      const e = this.depArea.get(id)?.get(n); const l = this.lembarId(id); if (!e || !l) continue;
      const r = e.area, luas = (r.b2 - r.b1 + 1) * (r.k2 - r.k1 + 1), awal = out.length;
      if (luas <= this.kotor.size) { for (let b = r.b1; b <= r.b2; b++) for (let k = r.k1; k <= r.k2; k++) cek(id, kunciSel(b, k)); }
      else { for (const h of this.kotor) if (Math.floor(h / KL) === id && didalam(r, barisDari(h % KL), kolomDari(h % KL))) out.push(h); for (const [j, at] of l.areaTumpah) if (beririsan(at, r) && this.kotor.has(id * KL + j)) out.push(id * KL + j); }
      if (out.length === awal) this.bersih.add(c);
    }
    return out;
  }
  private evaluasi(g: number): void {
    if ((++this.detak & 63) === 0 && Date.now() > this.tenggat) throw new KalkulasiTerlaluLama();
    const l = this.lembarId(Math.floor(g / KL)), q = g % KL, s = l?.sel.get(q);
    this.kotor.delete(g);
    if (!l || !s || s.f === undefined) return;
    if (!s.ast) { s.v = galat('#NAME?', 'Rumus belum bisa dibaca.'); return; }
    const b = barisDari(q), k = kolomDari(q);
    let h: Hasil;
    try { const c = this.konteks(l, b, k); h = c.hitung(s.ast); if (h instanceof Rujukan) h = c.larik(h); }
    catch (e) { if (e instanceof KalkulasiTerlaluLama) { this.kotor.add(g); throw e; } h = e instanceof RangeError ? galat('#NUM!', 'Rumus terlalu dalam untuk dihitung.') : galat('#VALUE!', e instanceof Error ? e.message : ''); }
    if (h instanceof FungsiLambda) h = galat('#CALC!', 'LAMBDA perlu dipanggil dengan nilai, misalnya =LAMBDA(x,x*2)(5).');
    if (h instanceof Rujukan) h = galat('#VALUE!');
    this.terhalang.delete(g);
    const lama = l.areaTumpah.get(q);
    if (!Array.isArray(h) || (h.length === 1 && h[0]!.length === 1)) { if (lama) this.hapusTumpah(l, q); const v = Array.isArray(h) ? h[0]![0]! : h; s.v = v === null ? 0 : v; return; }
    const area: Area = { b1: b, k1: k, b2: b + h.length - 1, k2: k + h[0]!.length - 1 };
    let halang = '';
    if (area.b2 >= MAKS_BARIS || area.k2 >= MAKS_KOLOM) halang = 'tepi lembar';
    for (let i = area.b1; i <= area.b2 && !halang; i++) for (let j = area.k1; j <= area.k2; j++) {
      const p = kunciSel(i, j); if (p === q) continue;
      const isi = l.sel.get(p), t = l.tumpah.get(p);
      if ((isi && (isi.f !== undefined || isi.v !== null)) || (t !== undefined && t !== q)) { halang = alamat(i, j); break; }
    }
    if (halang) { if (lama) this.hapusTumpah(l, q); this.terhalang.add(g); s.v = galat('#SPILL!', `Hasil butuh ruang kosong, tetapi terhalang ${halang}.`); return; }
    let beda = !lama || lama.b2 !== area.b2 || lama.k2 !== area.k2;
    if (beda && lama) this.hapusTumpah(l, q);
    for (let i = 0; i < h.length; i++) for (let j = 0; j < h[0]!.length; j++) {
      const v = h[i]![j]!, p = kunciSel(b + i, k + j); if (p === q) continue;
      if (!beda && !Object.is(l.nilaiTumpah.get(p), v)) beda = true;
      l.tumpah.set(p, q); l.nilaiTumpah.set(p, v ?? 0);
    }
    l.areaTumpah.set(q, area); l.maksB = Math.max(l.maksB, area.b2); l.maksK = Math.max(l.maksK, area.k2);
    s.v = h[0]![0] ?? 0;
    if (beda) this.tumpahBerubah.push({ lembar: l, area });
  }

  // ---------- evaluasi simpul ----------
  /** Hitung rumus lepas (untuk tutor, format bersyarat, validasi) tanpa menyimpan. */
  hitungLepas(rumus: string, l: LembarKerja, b = 0, k = 0): Hasil { const c = this.konteks(l, b, k); const h = c.hitung(urai(rumus)); return h instanceof Rujukan ? c.larik(h) : h; }
  hitungSimpul(s: Simpul, l: LembarKerja, b = 0, k = 0): Hasil { const c = this.konteks(l, b, k); const h = c.hitung(s); return h instanceof Rujukan ? c.larik(h) : h; }

  keArea(r: RefMentah, l: LembarKerja): { lembar: LembarKerja; area: Area } | null {
    const t = r.lembar === null ? l : this.cariLembar(r.lembar); if (!t) return null;
    const a = r.b1 ?? 0, z = r.b2 ?? MAKS_BARIS - 1, p = r.k1 ?? 0, q = r.k2 ?? MAKS_KOLOM - 1;
    return { lembar: t, area: { b1: Math.min(a, z), b2: Math.max(a, z), k1: Math.min(p, q), k2: Math.max(p, q) } };
  }
  private areaTabelPenuh(nama: string, l: LembarKerja, q: number): { lembar: LembarKerja; tabel: Tabel; area: Area } | null {
    let t = nama ? this.cariTabel(nama) : undefined;
    if (!nama) { const x = l.meta.tabel.find((y) => didalam(areaDari(y.area), barisDari(q), kolomDari(q))); if (x) t = { lembar: l, tabel: x }; }
    return t ? { ...t, area: areaDari(t.tabel.area) } : null;
  }
  private rujukTabel(s: Extract<Simpul, { j: 'tabel' }>, l: LembarKerja, b: number, k: number): Rujukan | Nilai {
    const t = this.areaTabelPenuh(s.tabel, l, kunciSel(b, k));
    if (!t) return galat('#NAME?', s.tabel ? `Tabel “${s.tabel}” tidak ditemukan.` : 'Referensi kolom ini hanya berlaku di dalam tabel.');
    let { b1, b2, k1, k2 } = t.area;
    if (s.kolom) { const cari = (n: string): number => { for (let j = t.area.k1; j <= t.area.k2; j++) if (keTeks(t.lembar.nilai(t.area.b1, j)).trim().toLowerCase() === n.toLowerCase()) return j; return -1; }; const x = cari(s.kolom[0]), y = cari(s.kolom[1]); if (x < 0 || y < 0) return galat('#REF!', `Kolom “${x < 0 ? s.kolom[0] : s.kolom[1]}” tidak ada di tabel ${t.tabel.nama}.`); k1 = Math.min(x, y); k2 = Math.max(x, y); }
    const akhir = t.tabel.total ? b2 - 1 : b2;
    if (s.bagian === 'kepala') b2 = b1;
    else if (s.bagian === 'total') { if (!t.tabel.total) return galat('#REF!', 'Tabel belum punya baris total.'); b1 = b2; }
    else if (s.bagian === 'data') { b1 += 1; b2 = Math.max(akhir, b1); }
    else if (s.bagian === 'barisIni') { if (b <= b1 || b > akhir) return galat('#VALUE!', 'Tanda @ hanya berlaku di baris data tabel.'); b1 = b2 = b; }
    return new Rujukan(t.lembar, { b1, b2, k1, k2 });
  }
  private bacaArea(l: LembarKerja, r: Area): Larik {
    const penuhB = r.b2 === MAKS_BARIS - 1, penuhK = r.k2 === MAKS_KOLOM - 1;
    const b2 = penuhB ? Math.max(r.b1, l.maksB) : r.b2, k2 = penuhK ? Math.max(r.k1, l.maksK) : r.k2;
    const luas = (b2 - r.b1 + 1) * (k2 - r.k1 + 1);
    if (luas > 2_000_000) throw new Error('Rentang terlalu besar untuk dihitung.');
    const n = luas > 64 ? `${l.id}:${r.b1},${r.k1},${b2},${k2}` : '';
    if (n) { const t = this.tembolok.get(n); if (t) return t; }
    const out: Larik = [];
    for (let b = r.b1; b <= b2; b++) { const brs: Nilai[] = new Array(k2 - r.k1 + 1); for (let k = r.k1; k <= k2; k++) brs[k - r.k1] = this.nilaiSel(l, b, k); out.push(brs); }
    if (n) this.tembolok.set(n, out);
    return out;
  }
  /** Nilai sel terkini; bila sel masih kotor (referensi dinamis) hitung dulu. */
  nilaiSel(l: LembarKerja, b: number, k: number): Nilai {
    const q = kunciSel(b, k), g = l.id * KL + q;
    if (this.setProses.has(g)) return galat('#SIKLUS!', 'Rumus memutar ke dirinya sendiri.');
    if (this.kotor.size && this.kotor.has(g)) this.pastikan(g);
    return l.nilai(b, k);
  }
  konteks(lembar: LembarKerja, b: number, k: number, lingkup: Lingkup = LINGKUP0): Konteks {
    const c: Konteks = {
      mesin: this, lembar, b, k, lingkup,
      larik: (h) => (h instanceof Rujukan ? this.bacaArea(h.lembar, h.area) : Array.isArray(h) ? h : [[h instanceof FungsiLambda ? galat('#CALC!') : h ?? null]]),
      tunggal: (h) => { if (h instanceof Rujukan) return this.nilaiSel(h.lembar, h.area.b1, h.area.k1); if (Array.isArray(h)) return h[0]![0]!; return h instanceof FungsiLambda ? galat('#CALC!') : h ?? null; },
      hitung: (s, lk) => (s === null ? null : this.simpul(s, lk && lk !== lingkup ? this.konteks(lembar, b, k, lk) : c)),
      panggil: (f, arg) => { if (arg.length > f.param.length) return galat('#VALUE!', 'Jumlah nilai untuk LAMBDA tidak sesuai.'); const m = new Map(f.lingkup); f.param.forEach((p, i) => m.set(p, arg[i] ?? null)); return this.simpul(f.badan, this.konteks(lembar, b, k, m)); },
    };
    return c;
  }
  private simpul(s: Simpul, c: Konteks): Hasil {
    if ((++this.detak & 1023) === 0 && Date.now() > this.tenggat) throw new KalkulasiTerlaluLama();
    switch (s.j) {
      case 'angka': case 'teks': case 'logika': return s.v;
      case 'galat': return galat(s.v, s.v === '#REF!' ? 'Rumus menunjuk sel yang sudah dihapus.' : '');
      case 'ref': { const r = this.keArea(s.r, c.lembar); return r ? new Rujukan(r.lembar, r.area) : galat('#REF!', `Lembar “${s.r.lembar}” tidak ditemukan.`); }
      case 'tabel': return this.rujukTabel(s, c.lembar, c.b, c.k);
      case 'nama': {
        const u = s.nama.toLowerCase(); const v = c.lingkup.get(u); if (v !== undefined) return v;
        const f = this.nama.get(u); if (f) return this.simpul(urai(f), c);
        return galat('#NAME?', `“${s.nama}” tidak dikenal. Jika maksudnya teks, apit dengan tanda kutip.`);
      }
      case 'persen': return angkat([c.hitung(s.a)], c, ([a]) => { const n = keAngka(a!); return apakahGalat(n) ? n : n / 100; });
      case 'unari': return s.op === '+' ? c.hitung(s.a) : angkat([c.hitung(s.a)], c, ([a]) => { const n = keAngka(a!); return apakahGalat(n) ? n : -n; });
      case 'irisan': { const h = c.hitung(s.a); if (h instanceof Rujukan) { const a = h.area; const b = a.b1 === a.b2 ? a.b1 : c.b, k = a.k1 === a.k2 ? a.k1 : c.k; return didalam(a, b, k) ? this.nilaiSel(h.lembar, b, k) : galat('#VALUE!', 'Tidak ada irisan dengan baris atau kolom ini.'); } return c.tunggal(h); }
      case 'tumpah': { const h = c.hitung(s.a); if (!(h instanceof Rujukan)) return galat('#REF!'); this.nilaiSel(h.lembar, h.area.b1, h.area.k1); const a = h.lembar.areaTumpah.get(kunciSel(h.area.b1, h.area.k1)); return a ? new Rujukan(h.lembar, a) : galat('#REF!', 'Sel itu tidak berisi rumus yang menumpahkan hasil.'); }
      case 'larik': return s.isi.map((b) => b.map((x) => c.tunggal(c.hitung(x))));
      case 'biner': {
        const a = c.hitung(s.a), b = c.hitung(s.b);
        if (s.op === ':') { if (a instanceof Rujukan && b instanceof Rujukan && a.lembar === b.lembar) return new Rujukan(a.lembar, { b1: Math.min(a.area.b1, b.area.b1), k1: Math.min(a.area.k1, b.area.k1), b2: Math.max(a.area.b2, b.area.b2), k2: Math.max(a.area.k2, b.area.k2) }); return galat('#VALUE!'); }
        return angkat([a, b], c, ([x, y]) => operator(s.op, x!, y!));
      }
      case 'panggil': { const f = c.hitung(s.f); if (!(f instanceof FungsiLambda)) return apakahGalat(f) ? f : galat('#VALUE!'); return c.panggil(f, s.arg.map((a) => c.hitung(a))); }
      case 'fungsi': return this.fungsi(s, c);
    }
  }
  private fungsi(s: Extract<Simpul, { j: 'fungsi' }>, c: Konteks): Hasil {
    const lok = c.lingkup.get(s.nama.toLowerCase());
    if (lok instanceof FungsiLambda) return c.panggil(lok, s.arg.map((a) => c.hitung(a)));
    const d = FUNGSI.get(s.nama);
    if (!d) { const f = this.nama.get(s.nama.toLowerCase()); if (f) { const h = this.simpul(urai(f), c); if (h instanceof FungsiLambda) return c.panggil(h, s.arg.map((a) => c.hitung(a))); } return galat('#NAME?', `Fungsi ${s.nama} tidak dikenal. Periksa ejaannya.`); }
    if (s.arg.length < d.min || s.arg.length > d.maks) return galat('#VALUE!', s.arg.length < d.min ? `${s.nama} butuh minimal ${d.min} bagian di dalam kurung.` : `${s.nama} paling banyak menerima ${d.maks} bagian.`);
    const u = d.ulang ?? 1, p = d.param, jenis = (i: number): string => (i < p.length ? p[i]! : p[p.length - u + ((i - p.length) % u)]!);
    const arg: unknown[] = []; let angkatkah = false;
    for (let i = 0; i < s.arg.length; i++) {
      const n = s.arg[i]!, j = jenis(i);
      if (j === 'l') { arg.push(n); continue; }
      const h = c.hitung(n);
      if (j === 'r') { arg.push(h); continue; }
      if (j === 'a') { arg.push(h instanceof FungsiLambda ? h : c.larik(h)); continue; }
      if (h instanceof Rujukan ? h.area.b1 !== h.area.b2 || h.area.k1 !== h.area.k2 : Array.isArray(h)) { angkatkah = true; arg.push(c.larik(h)); } else { const v = c.tunggal(h); if (!d.terimaGalat && apakahGalat(v)) return v; arg.push(v); }
    }
    if (!angkatkah) return d.f(arg, c);
    const idx = arg.map((_, i) => i).filter((i) => jenis(i) === 's' );
    return angkat(idx.map((i) => arg[i] as Hasil), c, (v) => { const a = [...arg]; for (let i = 0; i < idx.length; i++) { if (!d.terimaGalat && apakahGalat(v[i])) return v[i]!; a[idx[i]!] = v[i]; } return c.tunggal(d.f(a, c)); });
  }

  // ---------- muat & simpan ----------
  static dari(j: BukuJSON): Mesin {
    const m = new Mesin();
    for (const [n, f] of Object.entries(j.nama ?? {})) m.nama.set(n.toLowerCase(), f);
    for (const l of j.lembar) m.isiLembar(m.tambahLembar(l.nama), l);
    m.pasangUlang(); m.hitung();
    return m;
  }
  isiLembar(l: LembarKerja, j: LembarJSON): void {
    l.sel.clear(); l.maksB = l.maksK = 0;
    l.meta = { ...metaKosong(), ...structuredClone(j.meta ?? {}) };
    for (const [a, s] of Object.entries(j.sel)) {
      const m = /^([A-Z]+)(\d+)$/.exec(a); if (!m) continue;
      let k = 0; for (const h of m[1]!) k = k * 26 + h.charCodeAt(0) - 64; k--; const b = Number(m[2]) - 1;
      const x: Sel = { v: s.v === undefined ? null : dariJSON(s.v) };
      if (s.f !== undefined) x.f = s.f; if (s.g) x.g = s.g;
      l.sel.set(kunciSel(b, k), x); l.maksB = Math.max(l.maksB, b); l.maksK = Math.max(l.maksK, k);
    }
  }
  static lembarJSON(l: LembarKerja): LembarJSON {
    const sel: Record<string, SelJSON> = {};
    for (const [q, s] of l.sel) { const o: SelJSON = {}; if (s.v !== null) o.v = keJSON(s.v); if (s.f !== undefined) o.f = s.f; if (s.g) o.g = s.g; sel[alamat(barisDari(q), kolomDari(q))] = o; }
    return { nama: l.nama, sel, meta: structuredClone(l.meta) };
  }
  keBuku(aktif = 0): BukuJSON { return { versi: 1, aktif, lembar: this.lembar.map((l) => Mesin.lembarJSON(l)), ...(this.nama.size ? { nama: Object.fromEntries(this.nama) } : {}) }; }
}

function selArea(l: LembarKerja, a: Area): number[] { const o: number[] = []; for (let b = a.b1; b <= a.b2; b++) for (let k = a.k1; k <= a.k2; k++) o.push(l.id * KL + kunciSel(b, k)); return o; }
function areaDari(a: string): Area {
  const m = /^\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/.exec(a); if (!m) throw new Error(`Area tabel tidak sah: ${a}`);
  const k = (h: string): number => { let n = 0; for (const c of h) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
  return { b1: Number(m[2]) - 1, k1: k(m[1]!), b2: Number(m[4] ?? m[2]) - 1, k2: k(m[3] ?? m[1]!) };
}

/** Terapkan fungsi skalar ke gabungan larik dengan penyiaran (broadcast) ala Excel. */
export function angkat(arg: Hasil[], c: Konteks, f: (v: Nilai[]) => Nilai): Hasil {
  let B = 1, K = 1, larik = false;
  const isi = arg.map((a) => { if ((a instanceof Rujukan && (a.area.b1 !== a.area.b2 || a.area.k1 !== a.area.k2)) || Array.isArray(a)) { const l = c.larik(a); larik = true; B = Math.max(B, l.length); K = Math.max(K, l[0]!.length); return l; } return c.tunggal(a); });
  if (!larik) return f(isi as Nilai[]);
  const out: Larik = [];
  for (let b = 0; b < B; b++) { const brs: Nilai[] = []; for (let k = 0; k < K; k++) brs.push(f(isi.map((x) => { if (!Array.isArray(x)) return x as Nilai; const r = x.length === 1 ? 0 : b, s = x[0]!.length === 1 ? 0 : k; return r < x.length && s < x[0]!.length ? x[r]![s]! : galat('#N/A', 'Ukuran rentang tidak sama.'); }))); out.push(brs); }
  return out;
}
export function operator(op: string, a: Nilai, b: Nilai): Nilai {
  if (apakahGalat(a)) return a; if (apakahGalat(b)) return b;
  switch (op) {
    case '&': return keTeks(a) + keTeks(b);
    case '=': return bandingkan(a, b) === 0; case '<>': return bandingkan(a, b) !== 0;
    case '<': return bandingkan(a, b) < 0; case '>': return bandingkan(a, b) > 0; case '<=': return bandingkan(a, b) <= 0; case '>=': return bandingkan(a, b) >= 0;
  }
  const x = keAngka(a), y = keAngka(b); if (apakahGalat(x)) return x; if (apakahGalat(y)) return y;
  let r: number;
  switch (op) {
    case '+': r = x + y; break;
    case '-': r = x - y; if (r !== 0 && Math.abs(r) < Math.abs(x) * 1e-15) r = 0; break;
    case '*': r = x * y; break;
    case '/': if (y === 0) return galat('#DIV/0!', 'Pembaginya nol atau kosong.'); r = x / y; break;
    case '^': if (x === 0 && y === 0) return galat('#NUM!'); if (x === 0 && y < 0) return galat('#DIV/0!'); r = x ** y; break;
    default: return galat('#VALUE!');
  }
  return Number.isFinite(r) ? r : galat('#NUM!', 'Hasil di luar batas angka Excel.');
}
