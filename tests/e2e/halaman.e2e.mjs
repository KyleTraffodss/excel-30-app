import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { strict as assert } from 'node:assert';
import { fileURLToPath } from 'node:url';

const RUTE = [
  ['/analitik', 'Analitik belajar'], ['/kesalahan', 'Buku kesalahan'], ['/pencapaian', 'Pencapaian'],
  ['/profil', 'Profil'], ['/pengaturan', 'Pengaturan'], ['/bantuan', 'Bantuan'], ['/pustaka', 'Pustaka fungsi'],
  ['/latihan', 'Pusat latihan'], ['/latihan/simulasi', 'Pusat latihan'], ['/proyek', 'Proyek'], ['/ulasan', 'Jadwal ulasan'], ['/ujian', 'Ujian akhir'],
];

export default [
  { nama: 'semua halaman terbuka tanpa galat dan tanpa melebar di HP dan desktop', jalan: async ({ chromium, url, galat }) => {
    const b = await chromium.launch();
    for (const [lebar, tinggi] of [[360, 800], [768, 1024], [1366, 768]]) {
      const p = await b.newPage({ viewport: { width: lebar, height: tinggi } });
      p.setDefaultTimeout(8000);
      p.on('pageerror', (e) => galat.push(`${lebar}: ${e.message}`));
      p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('status of 404') && !m.text().includes('interactive-widget')) galat.push(`${lebar}: ${m.text()}`); });
      p.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/api/sehat')) galat.push(`${lebar}: ${r.status()} ${r.url()}`); });
      for (const [rute, judul] of RUTE) {
        await p.goto(`${url}#${rute}`);
        await p.locator('main h1').filter({ hasText: judul }).first().waitFor();
        const lebarHalaman = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (lebarHalaman > 0) galat.push(`${lebar}px ${rute} melebar ${lebarHalaman}px`);
      }
      await p.close();
    }
    await b.close();
  } },
  { nama: 'profil, pengaturan, cadangan, dan reset bekerja', jalan: async ({ chromium, url, galat }) => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 360, height: 800 } });
    p.setDefaultTimeout(10000);
    p.on('pageerror', (e) => galat.push(e.message));
    p.on('console', (m) => m.type() === 'error' && !m.text().includes('interactive-widget') && galat.push(m.text()));
    try {
      await p.goto(`${url}#/profil`);
      await p.getByLabel('Nama panggilan').fill('Wati');
      await p.getByLabel('Tujuan belajar').selectOption('usaha');
      await p.getByRole('button', { name: 'Simpan profil' }).click();
      await p.getByText('Profil tersimpan').waitFor();
      await p.reload(); await p.getByLabel('Nama panggilan').waitFor();
      assert.equal(await p.getByLabel('Nama panggilan').inputValue(), 'Wati');
      await p.goto(`${url}#/pengaturan`);
      await p.getByLabel('Tema').selectOption('gelap');
      assert.equal(await p.evaluate(() => document.documentElement.hasAttribute('data-gelap')), true);
      await p.getByLabel('Ukuran teks').selectOption('125');
      assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--skala-teks').trim()), '1.25');
      const [unduh] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Unduh cadangan' }).click()]);
      const teks = await readFile(await unduh.path(), 'utf8'), isi = JSON.parse(teks);
      assert.ok(Array.isArray(isi.isi.pekerjaan));
      assert.ok(isi.isi.profil.nama === 'Wati');
      await p.getByRole('button', { name: 'Hapus semua data' }).click();
      await p.getByRole('button', { name: 'Ya, hapus semuanya' }).click();
      await p.getByText('Semua data belajar').waitFor();
      await p.goto(`${url}#/profil`);
      await p.getByLabel('Nama panggilan').waitFor();
      assert.equal(await p.getByLabel('Nama panggilan').inputValue(), '');
      await p.goto(`${url}#/pengaturan`);
      await p.locator('input[type=file]').setInputFiles({ name: 'cadangan.json', mimeType: 'application/json', buffer: Buffer.from(teks) });
      await p.getByText(/dipulihkan/).waitFor();
      await p.goto(`${url}#/profil`);
      await p.getByLabel('Nama panggilan').waitFor();
      assert.equal(await p.getByLabel('Nama panggilan').inputValue(), 'Wati');
    } finally { await b.close(); }
  } },
  { nama: 'offline: materi yang belum pernah dibuka tetap termuat dari precache', jalan: async ({ chromium, galat }) => {
    const dist = resolve(fileURLToPath(new URL('../../dist', import.meta.url)));
    const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.csv': 'text/csv', '.json': 'application/json' };
    const srv = createServer(async (q, r) => {
      try {
        const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)), berkas = join(dist, p === sep ? 'index.html' : p);
        if (!berkas.startsWith(dist + sep)) return r.writeHead(404).end();
        const d = await readFile(berkas);
        r.writeHead(200, { 'content-type': JENIS[extname(berkas)] ?? 'application/octet-stream' }).end(d);
      } catch { r.writeHead(404).end(); }
    });
    await new Promise((y) => srv.listen(0, '127.0.0.1', y));
    const url = `http://127.0.0.1:${srv.address().port}/`;
    let mati = false;
    const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage();
    p.setDefaultTimeout(20000);
    p.on('pageerror', (e) => galat.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('interactive-widget')) galat.push(m.text()); });
    try {
      await p.goto(url);
      await p.getByRole('link', { name: 'Mulai dari nol' }).waitFor();
      await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await p.reload();
      await p.waitForFunction(() => !!navigator.serviceWorker.controller);
      await new Promise((y) => srv.close(y));
      mati = true;
      await p.goto(`${url}#/kelas/h10-p1/a`);
      await p.getByRole('button', { name: /^Periksa/ }).waitFor();
      await p.reload();
      await p.getByRole('button', { name: /^Periksa/ }).waitFor();
      await p.goto(`${url}#/pustaka`);
      await p.getByRole('heading', { name: 'Pustaka fungsi', exact: true }).waitFor();
    } finally { await c.close(); await b.close(); if (!mati) await new Promise((y) => srv.close(y)); }
  } },
];
