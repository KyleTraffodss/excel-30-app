import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer as createNet } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { strict as assert } from 'node:assert';
import { createServer as createVite } from 'vite';

const akar = fileURLToPath(new URL('../../', import.meta.url));
const TOKEN = 'token-penilai-e30-1234567890';

async function portBebas() {
  const srv = createNet();
  await new Promise((y) => srv.listen(0, '127.0.0.1', y));
  const { port } = srv.address();
  await new Promise((y) => srv.close(y));
  return port;
}
async function tunggu(url) {
  for (let i = 0; i < 100; i++) {
    try { const r = await fetch(url + 'api/sehat'); if (r.ok) return; } catch { /* belum siap */ }
    await new Promise((y) => setTimeout(y, 100));
  }
  throw new Error('Server ujian tidak kunjung siap.');
}

export default [{ nama: 'ujian server: salinan, kumpul, antrean penilai, tinjauan manual, hasil lulus', jalan: async ({ chromium, galat }) => {
  const port = await portBebas(), data = mkdtempSync(join(tmpdir(), 'e30-server-')), url = `http://127.0.0.1:${port}/`;
  const anak = spawn(process.execPath, [join(akar, 'server/dist/server.mjs')], { cwd: akar, env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', EXCEL30_TOKEN_PENILAI: TOKEN, EXCEL30_DATA: data }, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; anak.stdout.on('data', (d) => { log += d; }); anak.stderr.on('data', (d) => { log += d; });
  let vite;
  try {
    await tunggu(url);
    vite = await createVite({ root: akar, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
    const rujukan = await vite.ssrLoadModule('/tests/unit/rujukan-ujian.ts');
    const mulai = await (await fetch(url + 'api/ujian/mulai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"hindari":[]}' })).json();
    const selesai = rujukan.kerjakan(mulai.varian);
    const serahan = { ...rujukan.serahan(selesai, mulai.varian), percobaan: mulai.percobaan };
    const kumpul = await fetch(url + 'api/ujian/kumpul', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(serahan) });
    assert.equal(kumpul.status, 200);
    const hasilAwal = await kumpul.json();
    assert.equal(hasilAwal.keputusan, 'menunggu-tinjauan');

    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    p.setDefaultTimeout(20000);
    p.on('pageerror', (e) => galat.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('interactive-widget')) galat.push(m.text()); });
    try {
      await p.goto(url + '#/ujian');
      await p.getByRole('heading', { name: 'Ujian akhir', exact: true }).waitFor();
      await p.getByRole('button', { name: 'Masuk sebagai penilai', exact: true }).click();
      await p.getByLabel('Nama penilai').fill('Bu Rina');
      await p.getByLabel('Token penilai').fill(TOKEN);
      await p.getByRole('button', { name: 'Buka antrean', exact: true }).click();
      await p.getByRole('button', { name: 'Tinjau', exact: true }).click();
      const rekomendasi = p.locator('fieldset').filter({ hasText: /rekomendasi/i });
      await rekomendasi.locator('input[type=number]').fill('6');
      await rekomendasi.locator('textarea').fill('Dua rekomendasi didukung angka dan batasnya.');
      const visual = p.locator('fieldset').filter({ hasText: /visual/i });
      await visual.locator('input[type=number]').fill('5');
      await visual.locator('textarea').fill('Label dan pilihan grafik jelas.');
      await p.getByRole('button', { name: 'Simpan penilaian', exact: true }).click();
      await p.getByText(/Tinjauan tersimpan\. Lulus dengan 100 poin\./).waitFor();
      const sesudah = await (await fetch(url + 'api/ujian/percobaan/' + mulai.percobaan)).json();
      assert.equal(sesudah.hasil.keputusan, 'lulus');
      assert.equal(sesudah.hasil.total, 100);

      await p.getByRole('button', { name: 'Kembali ke ujian', exact: true }).click();
      const [jawab] = await Promise.all([
        p.waitForResponse((r) => r.url().endsWith('/api/ujian/mulai') && r.request().method() === 'POST'),
        p.getByRole('button', { name: 'Mulai ujian server', exact: true }).click(),
      ]);
      const kedua = await jawab.json();
      await p.getByRole('heading', { name: 'Ujian ' + kedua.varian, exact: true }).waitFor();
      await p.getByRole('button', { name: 'Simpan & keluar', exact: true }).click();
      await p.getByRole('button', { name: 'Lanjutkan ujian', exact: true }).waitFor();
      const tersimpan = await (await fetch(url + 'api/ujian/percobaan/' + kedua.percobaan)).json();
      assert.ok(tersimpan.buku && tersimpan.buku.lembar.length >= 8);
      await p.getByRole('button', { name: 'Lanjutkan ujian', exact: true }).click();
      await p.getByRole('button', { name: 'Kumpulkan', exact: true }).click();
      await p.getByRole('dialog').getByRole('button', { name: 'Ya, kumpulkan', exact: true }).click();
      await p.getByRole('heading', { name: /^Hasil varian [A-E]$/ }).waitFor();
      await p.getByText('Belum lulus', { exact: true }).waitFor();
      const akhir = await (await fetch(url + 'api/ujian/percobaan/' + kedua.percobaan)).json();
      assert.equal(akhir.hasil.keputusan, 'belum-lulus');
      assert.equal(akhir.hasil.mode, 'resmi');
    } finally { await b.close(); }
  } catch (e) { throw new Error(e.message + (log ? ' :: server: ' + log.slice(0, 300) : '')); }
  finally { await vite?.close(); anak.kill(); rmSync(data, { recursive: true, force: true, maxRetries: 3 }); }
} }];
