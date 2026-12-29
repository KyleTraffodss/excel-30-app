/** Uji beban ringan server ujian: 30 pengguna serentak × 4 permintaan API, lalu pastikan pembatas 429 bekerja. */
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { createServer as createNet } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { strict as assert } from 'node:assert';

const akar = fileURLToPath(new URL('..', import.meta.url));
const srvNet = createNet();
await new Promise((y) => srvNet.listen(0, '127.0.0.1', y));
const port = srvNet.address().port;
await new Promise((y) => srvNet.close(y));
const data = mkdtempSync(join(tmpdir(), 'e30-beban-'));
const url = `http://127.0.0.1:${port}/api/`;
const anak = spawn(process.execPath, [join(akar, 'server/dist/server.mjs')], { cwd: akar, env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', EXCEL30_DATA: data }, stdio: ['ignore', 'pipe', 'pipe'] });
let log = ''; anak.stdout.on('data', (d) => { log += d; }); anak.stderr.on('data', (d) => { log += d; });
const latensi = [];
async function minta(path, dataBody, metode = dataBody === undefined ? 'GET' : 'POST') {
  const t = performance.now();
  const r = await fetch(url + path, { method: metode, headers: dataBody === undefined ? {} : { 'Content-Type': 'application/json' }, body: dataBody === undefined ? undefined : JSON.stringify(dataBody) });
  const isi = await r.json(); latensi.push(performance.now() - t);
  return { status: r.status, isi };
}
const buku = { versi: 1, aktif: 0, lembar: [{ nama: 'Lembar1', sel: { A1: { v: 1 } } }] };
const N = 30;
try {
  for (let i = 0; i < 100; i++) { try { if ((await fetch(url + 'sehat')).ok) break; } catch { /* belum siap */ } await new Promise((y) => setTimeout(y, 100)); }
  const t0 = performance.now();
  const pengguna = await Promise.all(Array.from({ length: N }, async (_, i) => {
    const a = await minta('ujian/mulai', { hindari: [] });
    assert.equal(a.status, 201, `mulai ${i}: ${JSON.stringify(a.isi)}`);
    const b = await minta('ujian/simpan', { percobaan: a.isi.percobaan, buku, memo: 'Memo beban ' + i });
    assert.equal(b.status, 200, `simpan ${i}: ${JSON.stringify(b.isi)}`);
    const c = await minta('ujian/kumpul', { percobaan: a.isi.percobaan, varian: a.isi.varian, buku, memo: 'Memo beban ' + i, sumber: 'simulator' });
    assert.equal(c.status, 200, `kumpul ${i}: ${JSON.stringify(c.isi)}`);
    assert.equal(c.isi.keputusan, 'belum-lulus');
    const d = await minta('ujian/percobaan/' + a.isi.percobaan);
    assert.equal(d.status, 200); assert.equal(d.isi.hasil.keputusan, 'belum-lulus');
    return a.isi.percobaan;
  }));
  const totalMs = performance.now() - t0;
  const batas = await minta('ujian/mulai', { hindari: [] });
  assert.equal(batas.status, 429, 'pembatas laju seharusnya menolak permintaan ke-121');
  const urut = latensi.slice().sort((a, b) => a - b), p = (q) => Math.round(urut[Math.floor((urut.length - 1) * q)]);
  assert.equal(readdirSync(data).filter((f) => f.endsWith('.json')).length, N);
  assert.equal(pengguna.length, N);
  console.log(`LULUS beban ${N} pengguna serentak = ${latensi.length - 1} permintaan sukses + 1 pembatas 429 dalam ${(totalMs / 1000).toFixed(2)} dtk`);
  console.log(`Latensi permintaan: p50 ${p(0.5)} ms · p95 ${p(0.95)} ms · maks ${Math.round(urut.at(-1))} ms · rata ${Math.round(latensi.reduce((a, b) => a + b, 0) / latensi.length)} ms`);
  console.log(`Arsip tersimpan: ${readdirSync(data).filter((f) => f.endsWith('.json')).length} berkas`);
} catch (e) { console.error('GAGAL', e.message, log ? '\nServer: ' + log.slice(0, 500) : ''); process.exitCode = 1; }
finally { anak.kill(); rmSync(data, { recursive: true, force: true, maxRetries: 3 }); }
