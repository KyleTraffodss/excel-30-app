import { mkdtempSync, mkdirSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { HasilUjian, VarianUjian } from '@/kontrak/ujian';
import { buatServer } from '../../server/aplikasi';
import { kerjakan, kunci, serahan } from './rujukan-ujian';

const akar = fileURLToPath(new URL('../../', import.meta.url)), tmp = mkdtempSync(join(tmpdir(), 'excel30-')), dist = join(tmp, 'dist'), data = join(tmp, 'data'), TOKEN = 'token-uji-khusus-tes-123'; const semua: string[] = [];
const buat = (token?: string, batasMenit = 1000) => buatServer({ dist, data, sumber: `${akar}public/ujian`, kunci: `${akar}server/kunci`, token, maksBadan: 2_000_000, batasMenit });
const srv = buat(TOKEN), tanpa = buat(undefined, 3); let U = '', U2 = '';
beforeAll(async () => {
  mkdirSync(join(dist, 'assets'), { recursive: true });
  writeFileSync(join(dist, 'index.html'), '<h1>beranda</h1>');
  writeFileSync(join(dist, 'assets/app-abcdefgh.js'), '1');
  writeFileSync(join(tmp, 'rahasia.txt'), 'RAHASIA');
  // Junction direktori tidak memerlukan hak membuat symlink berkas di Windows.
  if (process.platform === 'win32') symlinkSync(tmp, join(dist, 'tautan'), 'junction');
  else symlinkSync(join(tmp, 'rahasia.txt'), join(dist, 'tautan.txt'));
  for (const s of [srv, tanpa]) await new Promise<void>((ok) => s.listen(0, '127.0.0.1', ok));
  U = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  U2 = `http://127.0.0.1:${(tanpa.address() as AddressInfo).port}`;
});
afterAll(() => { srv.close(); tanpa.close(); srv.closeAllConnections(); tanpa.closeAllConnections(); rmSync(tmp, { recursive: true, force: true }); });
const kirim = async (j: string, x: unknown, h: Record<string, string> = {}, u = U): Promise<{ status: number; x: never }> => { const r = await fetch(u + j, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: typeof x === 'string' ? x : JSON.stringify(x) }); const t = await r.text(); semua.push(t); return { status: r.status, x: JSON.parse(t) as never }; };
const ambil = async (j: string, h: Record<string, string> = {}): Promise<{ status: number; x: never }> => { const r = await fetch(U + j, { headers: h }); const t = await r.text(); semua.push(t); return { status: r.status, x: JSON.parse(t) as never }; };
const mentah = (path: string): Promise<{ status: number; isi: string }> => new Promise((ok, gagal) => { const u = new URL(U); request({ host: u.hostname, port: u.port, path }, (r) => { let s = ''; r.on('data', (d) => (s += d)).on('end', () => ok({ status: r.statusCode!, isi: s })); }).on('error', gagal).end(); });

describe('berkas statis', () => {
  it('header keamanan, cache, SPA', async () => { const r = await fetch(`${U}/`); expect(r.status).toBe(200); expect(r.headers.get('content-security-policy')).toMatch(/script-src 'self';/); expect(r.headers.get('x-content-type-options')).toBe('nosniff'); expect(r.headers.get('cache-control')).toBe('no-cache'); expect((await fetch(`${U}/`, { headers: { 'If-None-Match': r.headers.get('etag')! } })).status).toBe(304); expect((await fetch(`${U}/assets/app-abcdefgh.js`)).headers.get('cache-control')).toMatch(/immutable/); expect(await (await fetch(`${U}/hari/6`)).text()).toMatch(/beranda/); });
  it('menolak keluar folder', async () => { for (const p of ['/../rahasia.txt', '/%2e%2e/rahasia.txt', '/..%2frahasia.txt', '/assets/..%5c..%5crahasia.txt', process.platform === 'win32' ? '/tautan/rahasia.txt' : '/tautan.txt', '/%00', '/.git/config', '/%', '/server/kunci/kunci_A.json']) { const r = await mentah(p); expect([400, 404], p).toContain(r.status); expect(r.isi).not.toMatch(/RAHASIA|laba_kotor/); } expect((await fetch(`${U}/`, { method: 'DELETE' })).status).toBe(405); });
});
describe('API ujian', () => {
  it('alur mulai → simpan → lanjut → kumpul ganda → tinjau → lulus, tanpa kunci di respons', async () => {
    const m = (await kirim('/api/ujian/mulai', { hindari: ['A', 'B', 'C', 'D'] })).x as { percobaan: string; varian: VarianUjian; produk: string; transaksi: string }; expect(m.varian).toBe('E'); expect(m.transaksi).toMatch(/^id,tanggal/); const s = serahan(kerjakan(m.varian), m.varian, m.percobaan);
    expect((await kirim('/api/ujian/simpan', { percobaan: m.percobaan, buku: s.buku, memo: 'draf' })).status).toBe(200); expect((await ambil(`/api/ujian/percobaan/${m.percobaan}`)).x).toMatchObject({ varian: 'E', memo: 'draf', hasil: null });
    expect((await kirim('/api/ujian/kumpul', { ...s, varian: 'A' })).status).toBe(409); const [a, b] = await Promise.all([kirim('/api/ujian/kumpul', s), kirim('/api/ujian/kumpul', { ...s, memo: 'lain' })]); expect(a).toEqual(b); const h = a.x as HasilUjian; expect([h.mode, h.keputusan]).toEqual(['resmi', 'menunggu-tinjauan']); expect((await kirim('/api/ujian/simpan', { percobaan: m.percobaan, buku: s.buku })).status).toBe(409);
    const t = { percobaan: m.percobaan, penilai: 'Penguji', butir: h.butir.filter((x) => x.poin === null).map((x) => ({ id: x.id, poin: x.maks, catatan: 'Sesuai rubrik' })) }; expect((await kirim('/api/ujian/tinjau', t)).status).toBe(401); expect((await kirim('/api/ujian/tinjau', t, { Authorization: 'Bearer salah' })).status).toBe(401); expect((await kirim('/api/ujian/tinjau', { ...t, butir: [{ id: 'f-omzet', poin: 8, catatan: 'x' }] }, { Authorization: `Bearer ${TOKEN}` })).status).toBe(400);
    expect((await ambil('/api/ujian/tinjauan', { Authorization: `Bearer ${TOKEN}` })).x).toHaveLength(1); const l = (await kirim('/api/ujian/tinjau', t, { Authorization: `Bearer ${TOKEN}` })).x as HasilUjian; expect([l.total, l.keputusan]).toEqual([100, 'lulus']); expect(readdirSync(data).every((f) => f.endsWith('.json'))).toBe(true);
  });
  it('jawaban salah: respons tidak memuat kunci mana pun', async () => {
    const m = (await kirim('/api/ujian/mulai', { hindari: ['B', 'C', 'D', 'E'] })).x as { percobaan: string; varian: VarianUjian }; const h = (await kirim('/api/ujian/kumpul', serahan(kerjakan('A', { tanpaDedup: true }), 'A', m.percobaan))).x as HasilUjian; expect(h.keputusan).toBe('belum-lulus');
    for (const v of ['A', 'E'] as const) { const k = kunci(v); for (const t of [JSON.stringify(h), ...semua.filter((x) => !x.includes('"buku":{'))]) { for (const n of [k.omzet, k.laba_kotor, ...Object.values(k.cabang).flat(), ...Object.values(k.bulan).flat()]) expect(t.includes(String(n))).toBe(false); expect(t).not.toMatch(/laba_kotor|"kunci"/); } }
  });
  it('validasi masukan', async () => {
    const id = '00000000-0000-4000-8000-000000000000', B = { versi: 1, aktif: 0, lembar: [{ nama: 'S', sel: {} }] }; expect((await kirim('/api/ujian/mulai', { hindari: ['Z'] })).status).toBe(400); expect((await kirim('/api/ujian/mulai', '{rusak')).status).toBe(400); expect((await kirim('/api/ujian/mulai', '[]')).status).toBe(400); expect((await kirim('/api/ujian/mulai', {}, { 'Content-Type': 'text/plain' })).status).toBe(415);
    expect((await kirim('/api/ujian/kumpul', { percobaan: '../../etc/passwd' })).status).toBe(400); expect((await kirim('/api/ujian/simpan', { percobaan: id, buku: B })).status).toBe(404); for (const buku of [null, { ...B, lembar: [] }, { ...B, aktif: 5 }, { ...B, lembar: [{ nama: 'S', sel: { ZZ: { v: 1 } } }] }, { ...B, lembar: [{ nama: 'S', sel: { A1: { f: 'alert(1)' } } }] }]) expect((await kirim('/api/ujian/simpan', { percobaan: id, buku })).status).toBe(400);
    expect((await kirim('/api/ujian/mulai', { x: 'a'.repeat(2_100_000) })).status).toBe(413); expect((await ambil('/api/tidak-ada')).status).toBe(404); expect((await ambil('/api/sehat')).x).toEqual({ ok: true, tinjauan: true });
  });
  it('tanpa token tinjauan mati, dan permintaan dibatasi', async () => { expect((await kirim('/api/ujian/tinjau', {}, { Authorization: 'Bearer ' }, U2)).status).toBe(503); const s: number[] = []; for (let i = 0; i < 4; i++) s.push((await kirim('/api/ujian/mulai', {}, {}, U2)).status); expect(s.at(-1)).toBe(429); });
});
