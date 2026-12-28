/** Server ujian opsional: menyajikan dist/ dan menilai ujian resmi. Kunci hanya dibaca di sini dan tidak pernah dikirim. */
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { createReadStream, readFileSync } from 'node:fs';
import { mkdir, readdir, readFile, realpath, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import type { BukuJSON } from '@/inti/model';
import type { HasilUjian, VarianUjian } from '@/kontrak/ujian';
import { nilaiUjian, pilihVarian, terapkanTinjauan, TinjauanSalah } from '@/ujian/penilai';

export interface OpsiServer { /** folder hasil build */ dist: string; /** folder berisi A..E/{produk,transaksi}.csv */ sumber: string; kunci: string; data: string; /** tanpa token, tinjauan dimatikan */ token?: string | undefined; jam?: () => Date; maksBadan?: number; /** permintaan API per menit per alamat */ batasMenit?: number }
interface Percobaan { versi: 1; id: string; varian: VarianUjian; dibuat: string; diubah: string; buku?: BukuJSON; memo?: string; serahan?: { buku: BukuJSON; memo: string; sumber: 'simulator' | 'xlsx'; waktu: string }; hasil?: HasilUjian; riwayatTinjau?: { penilai: string; waktu: string; butir: { id: string; poin: number }[] }[] }
const VARIAN: VarianUjian[] = ['A', 'B', 'C', 'D', 'E'];
const JENIS: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.csv': 'text/csv; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8' };
const KEAMANAN: Record<string, string> = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
class Tolak extends Error { constructor(readonly status: number, pesan: string) { super(pesan); } }
const RE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const objek = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Bentuk buku diperiksa sebelum menyentuh mesin: ukuran, alamat, dan tipe isi. */
export function periksaBuku(x: unknown): BukuJSON {
  const salah = (p: string): never => { throw new Tolak(400, `Buku kerja tidak sah: ${p}`); };
  if (!objek(x) || x.versi !== 1 || !Array.isArray(x.lembar) || !Number.isInteger(x.aktif)) return salah('bentuk dasar.'); if (x.lembar.length < 1 || x.lembar.length > 30) salah('jumlah lembar harus 1 sampai 30.'); if ((x.aktif as number) < 0 || (x.aktif as number) >= x.lembar.length) salah('lembar aktif.');
  let n = 0; const nama = new Set<string>();
  for (const l of x.lembar as unknown[]) {
    if (!objek(l) || typeof l.nama !== 'string' || !l.nama || l.nama.length > 31 || !objek(l.sel)) return salah('lembar.'); const u = l.nama.toLowerCase(); if (nama.has(u)) salah('nama lembar ganda.'); nama.add(u); if (l.meta !== undefined && !objek(l.meta)) salah('pengaturan lembar.');
    const m = (l.meta ?? {}) as Record<string, unknown>; for (const k of ['gabung', 'tabel', 'validasi', 'cf', 'pivot', 'grafik', 'slicer', 'barisSembunyi']) if (m[k] !== undefined && (!Array.isArray(m[k]) || (m[k] as unknown[]).length > 5000)) salah(`pengaturan ${k}.`);
    for (const [a, s] of Object.entries(l.sel)) { if (++n > 100_000) salah('terlalu banyak sel (maksimal 100.000).'); if (!/^[A-Z]{1,3}[1-9]\d{0,6}$/.test(a) || !objek(s)) return salah(`sel ${a.slice(0, 12)}.`); if (s.f !== undefined && (typeof s.f !== 'string' || !s.f.startsWith('=') || s.f.length > 8192)) salah(`rumus di ${a}.`); const v = s.v; if (!(v === undefined || v === null || typeof v === 'number' || typeof v === 'boolean' || (typeof v === 'string' && v.length <= 32767) || (objek(v) && typeof v.galat === 'string'))) salah(`isi ${a}.`); }
  }
  if (x.nama !== undefined && (!objek(x.nama) || Object.values(x.nama).some((v) => typeof v !== 'string'))) salah('nama rentang.');
  return x as unknown as BukuJSON;
}

export function buatServer(o: OpsiServer): Server {
  const jam = o.jam ?? (() => new Date()), maks = o.maksBadan ?? 8 * 1024 * 1024, dist = resolve(o.dist), batas = o.batasMenit ?? 120;
  const sumber = new Map(VARIAN.map((v) => [v, { produk: readFileSync(join(o.sumber, v, 'produk.csv'), 'utf8'), transaksi: readFileSync(join(o.sumber, v, 'transaksi.csv'), 'utf8') }]));
  const kunci = new Map(VARIAN.map((v) => { const k = JSON.parse(readFileSync(join(o.kunci, `kunci_${v}.json`), 'utf8')) as { omzet: number; laba_kotor: number; valid: number; terbaik: string }; return [v, { omzet: k.omzet, laba: k.laba_kotor, valid: k.valid, terbaik: k.terbaik }]; }));
  // ---------- penyimpanan ----------
  const antre = new Map<string, Promise<unknown>>(); const berkas = (id: string): string => join(o.data, `${id}.json`);
  /** Pekerjaan pada satu percobaan berjalan bergiliran agar kiriman ganda tidak saling menimpa. */
  function giliran<T>(id: string, f: () => Promise<T>): Promise<T> { const p = (antre.get(id) ?? Promise.resolve()).then(f, f); const bersih = p.catch(() => undefined).then(() => { if (antre.get(id) === bersih) antre.delete(id); }); antre.set(id, bersih); return p; }
  async function baca(id: unknown): Promise<Percobaan> { if (typeof id !== 'string' || !RE_ID.test(id)) throw new Tolak(400, 'Nomor percobaan tidak sah.'); try { return JSON.parse(await readFile(berkas(id), 'utf8')) as Percobaan; } catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') throw new Tolak(404, 'Percobaan ujian tidak ditemukan.'); throw e; } }
  async function tulis(p: Percobaan): Promise<void> { await mkdir(o.data, { recursive: true, mode: 0o700 }); p.diubah = jam().toISOString(); const t = `${berkas(p.id)}.${randomUUID()}.tmp`; try { await writeFile(t, JSON.stringify(p), { mode: 0o600, flush: true }); await rename(t, berkas(p.id)); } catch (e) { await unlink(t).catch(() => undefined); throw e; } }
  // ---------- pembatas ----------
  const hit = new Map<string, { n: number; sampai: number }>();
  function batasi(a: string): void { const t = Date.now(); if (hit.size > 10_000) for (const [k, v] of hit) if (v.sampai < t) hit.delete(k); const x = hit.get(a); if (!x || x.sampai < t) { hit.set(a, { n: 1, sampai: t + 60_000 }); return; } if (++x.n > batas) throw new Tolak(429, 'Terlalu banyak permintaan. Tunggu satu menit, lalu coba lagi.'); }
  function wajibPenilai(q: IncomingMessage): void { if (!o.token) throw new Tolak(503, 'Tinjauan manual belum diaktifkan di server ini.'); const h = (s: string): Buffer => createHash('sha256').update(s).digest(); const m = /^Bearer (.+)$/.exec(q.headers.authorization ?? ''); if (!m || !timingSafeEqual(h(m[1]!), h(o.token))) throw new Tolak(401, 'Token penilai tidak cocok.'); }
  async function badan(q: IncomingMessage): Promise<Record<string, unknown>> {
    if (!/^application\/json\b/i.test(q.headers['content-type'] ?? '')) throw new Tolak(415, 'Kirim data sebagai application/json.'); if (Number(q.headers['content-length'] ?? 0) > maks) throw new Tolak(413, 'Data terlalu besar.');
    const b: Buffer[] = []; let n = 0; for await (const c of q) { n += (c as Buffer).length; if (n > maks) throw new Tolak(413, 'Data terlalu besar.'); b.push(c as Buffer); }
    let x: unknown; try { x = JSON.parse(Buffer.concat(b).toString('utf8') || '{}'); } catch { throw new Tolak(400, 'JSON tidak terbaca.'); } if (!objek(x)) throw new Tolak(400, 'Isi permintaan harus berupa objek.'); return x;
  }
  const memoSah = (x: unknown): string => { if (x === undefined) return ''; if (typeof x !== 'string' || x.length > 20_000) throw new Tolak(400, 'Memo harus teks, maksimal 20.000 huruf.'); return x; };
  const kirim = (r: ServerResponse, status: number, x: unknown): void => { const t = JSON.stringify(x); r.writeHead(status, { ...KEAMANAN, 'Content-Type': JENIS['.json'], 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(t) }); r.end(t); };

  async function api(q: IncomingMessage, r: ServerResponse, jalur: string): Promise<void> {
    const cara = q.method ?? 'GET'; const m = /^\/api\/ujian\/percobaan\/([^/]+)$/.exec(jalur);
    if (jalur === '/api/sehat' && cara === 'GET') return kirim(r, 200, { ok: true, tinjauan: !!o.token });
    batasi(q.socket.remoteAddress ?? '-');
    if (jalur === '/api/ujian/mulai' && cara === 'POST') {
      const x = await badan(q), h = x.hindari ?? []; if (!Array.isArray(h) || h.length > 50 || h.some((v) => !VARIAN.includes(v as VarianUjian))) throw new Tolak(400, 'Daftar varian yang dihindari tidak sah.');
      const varian = pilihVarian(h as VarianUjian[]), p: Percobaan = { versi: 1, id: randomUUID(), varian, dibuat: jam().toISOString(), diubah: '' }; await tulis(p); return kirim(r, 201, { percobaan: p.id, varian, ...sumber.get(varian)! });
    }
    if (m && cara === 'GET') { const p = await baca(m[1]); return kirim(r, 200, { percobaan: p.id, varian: p.varian, ...sumber.get(p.varian)!, dibuat: p.dibuat, diubah: p.diubah, buku: p.serahan?.buku ?? p.buku ?? null, memo: p.serahan?.memo ?? p.memo ?? '', hasil: p.hasil ?? null }); }
    if (jalur === '/api/ujian/simpan' && cara === 'POST') { const x = await badan(q), buku = periksaBuku(x.buku), memo = memoSah(x.memo); await baca(x.percobaan); return giliran(x.percobaan as string, async () => { const p = await baca(x.percobaan); if (p.serahan) throw new Tolak(409, 'Ujian ini sudah dikumpulkan, jadi tidak bisa diubah lagi.'); p.buku = buku; p.memo = memo; await tulis(p); kirim(r, 200, { ok: true, diubah: p.diubah }); }); }
    if (jalur === '/api/ujian/kumpul' && cara === 'POST') {
      const x = await badan(q); const awal = await baca(x.percobaan); if (awal.hasil) return kirim(r, 200, awal.hasil); if (x.varian !== awal.varian) throw new Tolak(409, 'Varian serahan berbeda dari varian percobaan ini.'); if (x.sumber !== 'simulator' && x.sumber !== 'xlsx') throw new Tolak(400, 'Sumber serahan tidak dikenal.'); const buku = periksaBuku(x.buku), memo = memoSah(x.memo), asal = x.sumber;
      return giliran(awal.id, async () => {
        const p = await baca(awal.id); if (p.hasil) return kirim(r, 200, p.hasil); let hasil: HasilUjian;
        try { hasil = nilaiUjian({ percobaan: p.id, varian: p.varian, buku, memo, sumber: asal }, sumber.get(p.varian)!, { mode: 'resmi', kunci: kunci.get(p.varian)! }); } catch (e) { catatGalat(e); throw new Tolak(422, 'Buku kerja tidak bisa dihitung. Periksa rumus yang terlalu berat, lalu kumpulkan lagi. Jawabanmu belum dianggap terkumpul.'); }
        p.serahan = { buku, memo, sumber: asal, waktu: jam().toISOString() }; delete p.buku; delete p.memo; p.hasil = hasil; await tulis(p); kirim(r, 200, hasil);
      });
    }
    if (jalur === '/api/ujian/tinjauan' && cara === 'GET') { wajibPenilai(q); const d = await readdir(o.data).catch(() => [] as string[]), a: unknown[] = []; for (const f of d) if (f.endsWith('.json') && RE_ID.test(f.slice(0, -5))) { const p = await baca(f.slice(0, -5)); if (p.hasil?.keputusan === 'menunggu-tinjauan') a.push({ percobaan: p.id, varian: p.varian, waktu: p.serahan?.waktu, total: p.hasil.total, butir: p.hasil.butir.filter((b) => b.poin === null) }); } return kirim(r, 200, a); }
    if (jalur === '/api/ujian/tinjau' && cara === 'POST') {
      wajibPenilai(q); const x = await badan(q); if (typeof x.penilai !== 'string' || !x.penilai.trim() || x.penilai.length > 80) throw new Tolak(400, 'Nama penilai wajib diisi.'); if (!Array.isArray(x.butir) || !x.butir.length || x.butir.length > 30 || x.butir.some((b) => !objek(b) || typeof b.id !== 'string' || typeof b.poin !== 'number' || typeof b.catatan !== 'string' || b.catatan.length > 2000)) throw new Tolak(400, 'Butir tinjauan tidak sah.');
      const butir = x.butir as { id: string; poin: number; catatan: string }[], penilai = x.penilai.trim(); await baca(x.percobaan);
      return giliran(x.percobaan as string, async () => { const p = await baca(x.percobaan); if (!p.hasil) throw new Tolak(409, 'Ujian ini belum dikumpulkan.'); try { p.hasil = terapkanTinjauan(p.hasil, butir, penilai); } catch (e) { if (e instanceof TinjauanSalah) throw new Tolak(400, e.message); throw e; } (p.riwayatTinjau ??= []).push({ penilai, waktu: jam().toISOString(), butir: butir.map((b) => ({ id: b.id, poin: b.poin })) }); await tulis(p); kirim(r, 200, p.hasil); });
    }
    throw new Tolak(404, 'Alamat API tidak ditemukan.');
  }
  async function statis(q: IncomingMessage, r: ServerResponse, jalur: string): Promise<void> {
    if (q.method !== 'GET' && q.method !== 'HEAD') throw new Tolak(405, 'Metode tidak didukung.'); let j: string; try { j = decodeURIComponent(jalur); } catch { throw new Tolak(400, 'Alamat tidak sah.'); } if (j.includes('\0') || j.includes('\\') || j.split('/').some((x) => x.startsWith('.'))) throw new Tolak(404, 'Tidak ditemukan.');
    const ada = async (f: string): Promise<{ f: string; besar: number; ubah: Date } | null> => { try { const a = await realpath(f), akar = await realpath(dist); if (a !== akar && !a.startsWith(akar + sep)) return null; const s = await stat(a); return s.isFile() ? { f: a, besar: s.size, ubah: s.mtime } : null; } catch { return null; } };
    let x = await ada(join(dist, j.endsWith('/') ? `${j}index.html` : j)); if (!x && !extname(j)) x = await ada(join(dist, 'index.html')); if (!x) throw new Tolak(404, 'Tidak ditemukan.');
    const etag = `W/"${x.besar.toString(16)}-${x.ubah.getTime().toString(16)}"`, abadi = /^\/assets\/.+-[\w-]{8,}\.\w+$/.test(j); const h: Record<string, string | number> = { ...KEAMANAN, 'Content-Type': JENIS[extname(x.f)] ?? 'application/octet-stream', 'Cache-Control': abadi ? 'public, max-age=31536000, immutable' : 'no-cache', ETag: etag };
    if (q.headers['if-none-match'] === etag) { r.writeHead(304, h); r.end(); return; } r.writeHead(200, { ...h, 'Content-Length': x.besar }); if (q.method === 'HEAD') { r.end(); return; } createReadStream(x.f).on('error', () => r.destroy()).pipe(r);
  }
  const catatGalat = (e: unknown): void => { console.error('[excel30]', e instanceof Error ? `${e.name}: ${e.message}` : 'galat'); };
  const srv = createServer((q, r) => {
    void (async () => { const jalur = (q.url ?? '/').split('?')[0]!; try { await (jalur.startsWith('/api/') ? api(q, r, jalur) : statis(q, r, jalur)); } catch (e) { const t = e instanceof Tolak ? e : new Tolak(500, 'Terjadi gangguan di server. Coba lagi sebentar.'); if (!(e instanceof Tolak)) catatGalat(e); if (r.headersSent) { r.destroy(); return; } if (t.status === 413) r.setHeader('Connection', 'close'); kirim(r, t.status, { galat: t.message }); q.resume(); } })();
  });
  srv.requestTimeout = 60_000; srv.headersTimeout = 15_000; return srv;
}
