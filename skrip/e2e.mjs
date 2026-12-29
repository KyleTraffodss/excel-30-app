/** Jalankan tests/e2e/*.e2e.mjs terhadap hasil build lokal. */
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const akar = join(import.meta.dirname, '..'), dist = resolve(akar, process.env.EXCEL30_DIST || 'dist');
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.csv': 'text/csv', '.json': 'application/json' };
const server = createServer(async (q, r) => {
  try {
    const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname));
    const berkas = join(dist, p === sep ? 'index.html' : p);
    if (!berkas.startsWith(dist + sep)) return r.writeHead(404).end();
    const b = await readFile(berkas);
    r.writeHead(200, { 'content-type': JENIS[extname(berkas)] ?? 'application/octet-stream' }).end(b);
  } catch { r.writeHead(404).end(); }
});
const lokal = createRequire(import.meta.url);
function playwright() {
  if (process.env.EXCEL30_PLAYWRIGHT) return lokal(process.env.EXCEL30_PLAYWRIGHT);
  try { return lokal('playwright'); }
  catch { return createRequire(join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright'); }
}
const mesin = process.env.EXCEL30_BROWSER || 'chromium';
const browser = playwright()[mesin];
const opsiBrowser = process.env.EXCEL30_EXECUTABLE ? { executablePath: process.env.EXCEL30_EXECUTABLE } : {};
if (!['chromium', 'firefox', 'webkit'].includes(mesin)) throw new Error('Mesin browser tidak dikenal.');
const berkas = readdirSync(join(akar, 'tests/e2e')).filter((f) => f.endsWith('.e2e.mjs'));
const kasus = (await Promise.all(berkas.map(async (f) => (await import(pathToFileURL(join(akar, 'tests/e2e', f)).href)).default))).flat()
  .filter((k) => k.nama.includes(process.env.EXCEL30_CASE || ''));
if (!kasus.length) throw new Error('Tidak ada kasus uji yang cocok.');
await new Promise((y) => server.listen(0, '127.0.0.1', y));
const url = `http://127.0.0.1:${server.address().port}/`;
const hasil = [];
for (const k of kasus) {
  const t = Date.now(), galat = [], terbuka = new Set();
  async function lacak(p) {
    const b = await p;
    terbuka.add(b);
    b.on('close', () => terbuka.delete(b));
    return b;
  }
  const chromium = {
    launch: (opsi) => lacak(browser.launch({ ...opsiBrowser, ...opsi })),
    launchPersistentContext: (dir, opsi) => lacak(browser.launchPersistentContext(dir,
      { ...opsiBrowser, ...opsi, ...(mesin === 'firefox' ? { isMobile: undefined } : {}) })),
  };
  try { await k.jalan({ chromium, url, galat }); }
  catch (e) { galat.push(String(e.message).split('\n').slice(0, 8).join(' | ')); }
  finally { await Promise.all([...terbuka].map((b) => b.close())); }
  hasil.push({ nama: k.nama, lulus: !galat.length, ms: Date.now() - t, galat });
}
server.close();
for (const h of hasil) console.log(`${h.lulus ? 'LULUS' : 'GAGAL'} ${h.nama} (${h.ms} ms)${h.galat.map((g) => `\n   ${g}`).join('')}`);
process.exitCode = hasil.every((h) => h.lulus) ? 0 : 1;
