/** Uji rendam: pengguna serentak terus-menerus selama beberapa detik; catat galat, latensi, memori, dan berkas. */
import { execFileSync, spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { createServer as createNet } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { strict as assert } from 'node:assert';

const akar = fileURLToPath(new URL('..', import.meta.url));
const detik = Number(process.env.EXCEL30_RENDAM_DETIK ?? 60), pengguna = Number(process.env.EXCEL30_RENDAM_PENGGUNA ?? 4);
assert.ok(Number.isFinite(detik) && detik >= 5, 'EXCEL30_RENDAM_DETIK minimal 5.');
assert.ok(Number.isInteger(pengguna) && pengguna >= 1 && pengguna <= 20, 'EXCEL30_RENDAM_PENGGUNA 1–20.');
const srvNet = createNet();
await new Promise((y) => srvNet.listen(0, '127.0.0.1', y));
const port = srvNet.address().port;
await new Promise((y) => srvNet.close(y));
const data = mkdtempSync(join(tmpdir(), 'e30-rendam-'));
const url = `http://127.0.0.1:${port}/api/`;
const anak = spawn(process.execPath, [join(akar, 'server/dist/server.mjs')], { cwd: akar, env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', EXCEL30_DATA: data, EXCEL30_BATAS_MENIT: '1000000' }, stdio: ['ignore', 'pipe', 'pipe'] });
let log = ''; anak.stdout.on('data', (d) => { log += d; }); anak.stderr.on('data', (d) => { log += d; });
function memori(pid) {
  try { const out = execFileSync('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], { encoding: 'utf8' }); const m = /"([^"]*)","(\d+)","[^"]*","[^"]*","([\d.,]+) K"/.exec(out); return m ? Math.round(Number(m[3].replace(/[.,]/g, '')) / 1024) : null; } catch { return null; }
}
const latensi = [], status = new Map(), galat = [];
let selesai = 0;
async function minta(path, dataBody) {
  const t = performance.now();
  try {
    const r = await fetch(url + path, { method: dataBody === undefined ? 'GET' : 'POST', headers: dataBody === undefined ? {} : { 'Content-Type': 'application/json' }, body: dataBody === undefined ? undefined : JSON.stringify(dataBody), signal: AbortSignal.timeout(15000) });
    const isi = await r.json();
    latensi.push(performance.now() - t);
    status.set(r.status, (status.get(r.status) ?? 0) + 1);
    if (r.status >= 500) galat.push(`${r.status} ${path}: ${JSON.stringify(isi).slice(0, 120)}`);
    return { status: r.status, isi };
  } catch (e) { galat.push(`${path}: ${e.message}`); status.set('galat', (status.get('galat') ?? 0) + 1); return { status: 0, isi: null }; }
}
const buku = { versi: 1, aktif: 0, lembar: [{ nama: 'Lembar1', sel: { A1: { v: 1 }, A2: { v: 2 }, A3: { v: '=SUM(A1:A2)' } } }] };
try {
  for (let i = 0; i < 100; i++) { try { if ((await fetch(url + 'sehat')).ok) break; } catch { /* belum siap */ } await new Promise((y) => setTimeout(y, 100)); }
  const memAwal = memori(anak.pid), berkasAwal = readdirSync(data).filter((f) => f.endsWith('.json')).length;
  const awal = performance.now(), akhir = awal + detik * 1000;
  await Promise.all(Array.from({ length: pengguna }, async (_, i) => {
    let putaran = 0;
    while (performance.now() < akhir) {
      putaran++;
      const m = await minta('ujian/mulai', { hindari: [] });
      if (m.status !== 201) { galat.push(`mulai pengguna ${i}: ${m.status}`); break; }
      const id = m.isi.percobaan;
      const g = await minta('ujian/percobaan/' + id);
      if (g.status !== 200) galat.push(`ambil pengguna ${i}: ${g.status}`);
      const s = await minta('ujian/simpan', { percobaan: id, buku, memo: `Rendam ${i}-${putaran}` });
      if (s.status !== 200) galat.push(`simpan pengguna ${i}: ${s.status}`);
      if (putaran % 3 === 0) {
        const k = await minta('ujian/kumpul', { percobaan: id, varian: m.isi.varian, buku, memo: 'Rendam selesai', sumber: 'simulator' });
        if (k.status !== 200 || k.isi.keputusan !== 'belum-lulus') galat.push(`kumpul pengguna ${i}: ${k.status} ${JSON.stringify(k.isi).slice(0, 100)}`);
      }
      selesai++;
    }
  }));
  const durasi = (performance.now() - awal) / 1000;
  const memAkhir = memori(anak.pid), berkas = readdirSync(data).filter((f) => f.endsWith('.json')).length;
  const urut = latensi.slice().sort((a, b) => a - b), p = (q) => Math.round(urut[Math.floor((urut.length - 1) * q)]);
  console.log(`Rendam ${pengguna} pengguna × ${detik} dtk: ${selesai} siklus, ${latensi.length} permintaan dalam ${durasi.toFixed(1)} dtk`);
  console.log(`Status: ${[...status].map(([k, v]) => `${k}=${v}`).join(' · ')}`);
  console.log(`Latensi: p50 ${p(0.5)} ms · p95 ${p(0.95)} ms · p99 ${p(0.99)} ms · maks ${Math.round(urut.at(-1) ?? 0)} ms`);
  console.log(`Memori server: ${memAwal ?? '?'} MiB → ${memAkhir ?? '?'} MiB · berkas: ${berkasAwal} → ${berkas}`);
  assert.equal(galat.length, 0, `Galat selama rendam: ${galat.slice(0, 5).join(' | ')}`);
  assert.ok(latensi.length >= pengguna * 3, 'Terlalu sedikit permintaan.');
  assert.equal(berkas, berkasAwal + selesai, 'Jumlah arsip tidak sama dengan percobaan yang dimulai.');
  console.log('LULUS uji rendam tanpa galat 5xx atau permintaan gagal.');
} catch (e) { console.error('GAGAL', e.message, log ? '\nServer: ' + log.slice(0, 500) : ''); process.exitCode = 1; }
finally { anak.kill(); rmSync(data, { recursive: true, force: true, maxRetries: 3 }); }
