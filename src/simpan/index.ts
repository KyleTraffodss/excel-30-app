import type { BukuJSON } from '@/inti/model';
import type { Pekerjaan, Percobaan, Profil, Simpanan, StatusSimpan } from '@/kontrak/progres';
import { bacaCadangan, DataTidakSah, gabungPercobaan, MIGRASI, periksaPekerjaan, periksaPercobaan, profilAwal, rapikanPercobaan, rapikanProfil, tulisCadangan, VERSI_SKEMA } from './skema';

type Toko = 'profil' | 'pekerjaan' | 'percobaan' | 'cadangan';
const TOKO: Toko[] = ['profil', 'pekerjaan', 'percobaan', 'cadangan'];
interface Tunggu { buku: BukuJSON; tambahan?: Record<string, unknown> }
interface Pesan { t: 'pekerjaan'; id: string; rev: number }
const janji = <T>(r: IDBRequest<T>): Promise<T> => new Promise((y, n) => { r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
const tuntas = (t: IDBTransaction): Promise<void> => new Promise((y, n) => { t.oncomplete = () => y(); t.onabort = () => n(t.error ?? new DOMException('Transaksi dibatalkan', 'AbortError')); t.onerror = () => { /* onabort menyusul */ }; });

export interface OpsiSimpanan { idb?: IDBFactory | undefined; nama?: string; kini?: () => number; jedaMs?: number; saluran?: boolean }

/** Penyimpanan lokal. Memori selalu memegang data terbaru, sehingga kegagalan tulis tidak menghilangkan pekerjaan. */
export class SimpananLokal implements Simpanan {
  private db: IDBDatabase | null = null; private memori = false; private bukaan: Promise<void> | null = null;
  private p: Profil; private coba = new Map<string, Percobaan>(); private kerja = new Map<string, Pekerjaan>();
  private rev = new Map<string, number>(); private tunggu = new Map<string, Tunggu>(); private timer = new Map<string, ReturnType<typeof setTimeout>>();
  private gagalTulis = { profil: false, percobaan: new Set<string>() };
  private st: StatusSimpan; private pendengar = new Set<() => void>(); private konflik = new Set<(id: string) => void>();
  private saluran: BroadcastChannel | null = null; private antre: Promise<unknown> = Promise.resolve();
  private readonly o: Required<Omit<OpsiSimpanan, 'idb'>> & { idb: IDBFactory | undefined };
  constructor(o: OpsiSimpanan = {}) {
    this.o = { nama: 'excel30', kini: Date.now, jedaMs: 350, saluran: true, ...o, idb: 'idb' in o ? o.idb : globalThis.indexedDB };
    this.p = profilAwal(this.o.kini()); this.st = { s: 'tersimpan', pada: this.o.kini() };
  }

  buka(): Promise<void> { return (this.bukaan ??= this.bukaSekali()); }
  private async bukaSekali(): Promise<void> {
    try {
      if (!this.o.idb) throw new Error('IndexedDB tidak tersedia');
      this.db = await this.bukaDb(this.o.idb);
      this.db.onversionchange = () => { this.db?.close(); this.db = null; this.atur({ s: 'gagal', penuh: false, pesan: 'Aplikasi diperbarui di tab lain. Muat ulang halaman ini.' }); };
      const t = this.db.transaction(['profil', 'percobaan']);
      const [p, c] = await Promise.all([janji<unknown>(t.objectStore('profil').get('utama')), janji<unknown[]>(t.objectStore('percobaan').getAll())]);
      if (p !== undefined) this.p = rapikanProfil(p, this.o.kini());
      for (const x of c) try { const y = periksaPercobaan(x); this.coba.set(y.id, y); } catch { /* satu catatan rusak tidak boleh menahan sisanya */ }
    } catch { this.memori = true; this.db = null; this.atur({ s: 'gagal', penuh: false, pesan: 'Browser ini tidak mengizinkan penyimpanan. Pekerjaanmu hilang saat halaman ditutup.' }); }
    if (this.o.saluran && typeof BroadcastChannel !== 'undefined') {
      this.saluran = new BroadcastChannel(this.o.nama);
      this.saluran.onmessage = (e: MessageEvent<Pesan>) => { const m = e.data; if (m.t === 'pekerjaan' && this.rev.has(m.id) && this.rev.get(m.id) !== m.rev) this.konflik.forEach((f) => f(m.id)); };
    }
    if (typeof document !== 'undefined') { const f = (): void => { void this.tulisSemua(); }; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') f(); }); addEventListener('pagehide', f); }
    this.kabari();
  }
  private bukaDb(idb: IDBFactory): Promise<IDBDatabase> {
    return new Promise((y, n) => {
      const r = idb.open(this.o.nama, VERSI_SKEMA);
      r.onupgradeneeded = (e) => {
        const db = r.result, t = r.transaction!;
        for (const s of TOKO) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, s === 'pekerjaan' || s === 'percobaan' ? { keyPath: 'id' } : {});
        if (e.oldVersion === 1) for (const s of ['profil', 'pekerjaan', 'percobaan'] as const) { const c = t.objectStore(s).openCursor(); c.onsuccess = () => { const k = c.result; if (!k) return; k.update(MIGRASI[1][s](k.value as Record<string, unknown>)); k.continue(); }; }
      };
      r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); r.onblocked = () => n(new Error('Tab lain memakai versi lama'));
    });
  }

  private atur(s: StatusSimpan): void { this.st = s; this.kabari(); }
  private kabari(): void { this.pendengar.forEach((f) => f()); }
  /** Semua tulisan berurutan; galat menjadi status, bukan lemparan, karena data tetap ada di memori. */
  private tulis(f: (t: IDBTransaction) => void | Promise<void>, toko: Toko[]): Promise<boolean> {
    const kerja = async (): Promise<boolean> => {
      if (!this.db) return false;
      if (this.st.s !== 'gagal') this.atur({ s: 'menyimpan' });
      try {
        const t = this.db.transaction(toko, 'readwrite'), selesai = tuntas(t);
        try { await f(t); } catch (e) { try { t.abort(); } catch { /* sudah batal */ } await selesai.catch(() => undefined); throw e; }
        await selesai; return true;
      } catch (e) {
        const penuh = e instanceof DOMException && e.name === 'QuotaExceededError';
        this.atur({ s: 'gagal', penuh, pesan: penuh ? 'Penyimpanan browser penuh. Pekerjaan masih ada di layar. Kosongkan ruang, lalu tekan Coba lagi.' : 'Belum bisa menyimpan. Pekerjaan masih ada di layar. Tekan Coba lagi.' }); return false;
      }
    };
    const h = this.antre.then(kerja, kerja); this.antre = h; return h;
  }
  private beres(): void { if (!this.memori && !this.gagalTulis.profil && !this.gagalTulis.percobaan.size && !this.tunggu.size) this.atur({ s: 'tersimpan', pada: this.o.kini() }); }

  profil(): Profil { return this.p; }
  async ubahProfil(f: (p: Profil) => Profil): Promise<void> {
    this.p = f(this.p); this.kabari(); const p = this.p;
    this.gagalTulis.profil = !(await this.tulis((t) => { t.objectStore('profil').put(p, 'utama'); }, ['profil'])); this.beres();
  }

  async pekerjaan(id: string): Promise<Pekerjaan | null> {
    const w = this.tunggu.get(id); if (w) return { id, buku: w.buku, diubah: this.o.kini(), rev: this.rev.get(id) ?? 0, ...(w.tambahan ? { tambahan: w.tambahan } : {}) };
    if (!this.db) return this.kerja.get(id) ?? null;
    await this.antre;
    const v = await janji<unknown>(this.db.transaction('pekerjaan').objectStore('pekerjaan').get(id)); if (v === undefined) { this.rev.set(id, 0); return null; }
    try { const p = periksaPekerjaan(v); this.rev.set(id, p.rev); return p; } catch (e) { if (e instanceof DataTidakSah) return null; throw e; }
  }
  async simpanPekerjaan(id: string, buku: BukuJSON, tambahan?: Record<string, unknown>, segera = false): Promise<void> {
    this.tunggu.set(id, tambahan ? { buku, tambahan } : { buku });
    const t = this.timer.get(id); if (t) clearTimeout(t);
    if (segera) return this.tulisPekerjaan(id);
    this.timer.set(id, setTimeout(() => void this.tulisPekerjaan(id), this.o.jedaMs));
  }
  private async tulisPekerjaan(id: string): Promise<void> {
    const t = this.timer.get(id); if (t) { clearTimeout(t); this.timer.delete(id); }
    const w = this.tunggu.get(id); if (!w) return;
    let bentrok = false, rev = 0;
    const buat = (r: number, i = id): Pekerjaan => ({ id: i, buku: w.buku, diubah: this.o.kini(), rev: r, ...(w.tambahan ? { tambahan: w.tambahan } : {}) });
    if (this.memori) { this.kerja.set(id, buat((this.kerja.get(id)?.rev ?? 0) + 1)); this.tunggu.delete(id); return; }
    const ok = await this.tulis(async (tx) => {
      const s = tx.objectStore('pekerjaan'), lama = (await janji<Pekerjaan | undefined>(s.get(id)))?.rev ?? 0, tahu = this.rev.get(id);
      bentrok = tahu !== undefined && lama !== tahu;
      // Tab lain sudah menulis: jangan menimpa. Versi tab ini disimpan terpisah supaya tidak hilang.
      if (bentrok) s.put(buat(1, `${id}~salinan`)); else { rev = lama + 1; s.put(buat(rev)); }
    }, ['pekerjaan']);
    if (!ok) return;
    if (this.tunggu.get(id) === w) this.tunggu.delete(id);
    if (bentrok) this.konflik.forEach((f) => f(id)); else { this.rev.set(id, rev); this.saluran?.postMessage({ t: 'pekerjaan', id, rev } satisfies Pesan); }
    this.beres();
  }
  private async tulisSemua(): Promise<void> { await Promise.all([...this.tunggu.keys()].map((id) => this.tulisPekerjaan(id))); }
  async hapusPekerjaan(id: string): Promise<void> {
    const t = this.timer.get(id); if (t) clearTimeout(t); this.timer.delete(id); this.tunggu.delete(id); this.kerja.delete(id);
    if (await this.tulis((x) => { x.objectStore('pekerjaan').delete(id); }, ['pekerjaan'])) { this.rev.set(id, 0); this.beres(); }
  }

  async catat(p0: Percobaan): Promise<void> {
    const p = gabungPercobaan(this.coba.get(p0.id), rapikanPercobaan(p0)); this.coba.set(p.id, p); this.kabari();
    const ok = await this.tulis(async (t) => { const s = t.objectStore('percobaan'); s.put(gabungPercobaan(await janji<Percobaan | undefined>(s.get(p.id)), p)); }, ['percobaan']);
    if (ok) this.gagalTulis.percobaan.delete(p.id); else if (!this.memori) this.gagalTulis.percobaan.add(p.id);
    this.beres();
  }
  percobaan(): Percobaan[] { return [...this.coba.values()].sort((a, b) => a.selesai - b.selesai); }
  status(): StatusSimpan { return this.st; }
  async cobaLagi(): Promise<void> {
    if (this.memori) return;
    this.atur({ s: 'menyimpan' });
    if (this.gagalTulis.profil) await this.ubahProfil((p) => p);
    for (const id of [...this.gagalTulis.percobaan]) await this.catat(this.coba.get(id)!);
    await this.tulisSemua();
  }
  langgan(f: () => void): () => void { this.pendengar.add(f); return () => { this.pendengar.delete(f); }; }
  saatKonflik(f: (id: string) => void): () => void { this.konflik.add(f); return () => { this.konflik.delete(f); }; }

  async ekspor(): Promise<string> {
    await this.tulisSemua(); await this.antre;
    const pekerjaan = this.db ? await janji<Pekerjaan[]>(this.db.transaction('pekerjaan').objectStore('pekerjaan').getAll()) : [...this.kerja.values()];
    return tulisCadangan({ profil: this.p, pekerjaan, percobaan: this.percobaan() }, this.o.kini());
  }
  async pulihkan(teks: string): Promise<{ ok: true; ringkas: string } | { ok: false; pesan: string }> {
    let isi; try { isi = bacaCadangan(teks); } catch (e) { return { ok: false, pesan: e instanceof DataTidakSah ? e.message : 'Berkas cadangan tidak bisa dibaca.' }; }
    if (!(await this.gantiSemua(isi))) return { ok: false, pesan: 'Pemulihan gagal ditulis. Data lama tetap utuh.' };
    return { ok: true, ringkas: `${isi.percobaan.length} catatan latihan dan ${isi.pekerjaan.length} lembar kerja dipulihkan.` };
  }
  async hapusSemua(): Promise<void> { await this.gantiSemua({ profil: profilAwal(this.o.kini()), pekerjaan: [], percobaan: [] }); }
  /** Teks cadangan otomatis sebelum pemulihan/penghapusan terakhir, atau null. */
  async cadanganOtomatis(): Promise<string | null> { return this.db ? ((await janji<string | undefined>(this.db.transaction('cadangan').objectStore('cadangan').get('terakhir'))) ?? null) : null; }
  /** Satu transaksi: cadangkan yang lama, kosongkan, isi yang baru. Gagal di titik mana pun = data lama utuh. */
  private async gantiSemua(isi: { profil: Profil; pekerjaan: Pekerjaan[]; percobaan: Percobaan[] }): Promise<boolean> {
    const lama = await this.ekspor();
    const ok = this.memori || (await this.tulis((t) => {
      t.objectStore('cadangan').put(lama, 'terakhir'); for (const s of ['pekerjaan', 'percobaan'] as const) { t.objectStore(s).clear(); for (const x of isi[s]) t.objectStore(s).put(x); }
      t.objectStore('profil').put(isi.profil, 'utama');
    }, TOKO));
    if (!ok) return false;
    this.timer.forEach((t) => clearTimeout(t)); this.timer.clear(); this.tunggu.clear(); this.rev.clear(); this.gagalTulis = { profil: false, percobaan: new Set() };
    this.p = isi.profil; this.coba = new Map(isi.percobaan.map((x) => [x.id, x])); this.kerja = new Map(isi.pekerjaan.map((x) => [x.id, x])); this.beres(); this.kabari(); return true;
  }
  /** Untuk pengujian. */
  async tutup(): Promise<void> { await this.tulisSemua(); await this.antre; this.saluran?.close(); this.db?.close(); }
}
export const simpanan = new SimpananLokal();
