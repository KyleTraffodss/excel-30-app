/** Jalankan semua tests/e2e/*.e2e.mjs bersamaan terhadap dist/. Butuh Playwright global; pakai: node skrip/e2e.mjs */
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';

const akar = join(import.meta.dirname, '..'), dist = join(akar, 'dist');
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.csv': 'text/csv', '.json': 'application/json' };
const server = createServer(async (q, r) => { const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); try { const b = await readFile(join(dist, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': JENIS[extname(p)] ?? 'text/html' }).end(b); } catch { r.writeHead(404).end(); } });
await new Promise((y) => server.listen(0, '127.0.0.1', y));
const url = `http://127.0.0.1:${server.address().port}/`;
const { chromium } = createRequire(join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright');
const berkas = readdirSync(join(akar, 'tests/e2e')).filter((f) => f.endsWith('.e2e.mjs'));
const kasus = (await Promise.all(berkas.map(async (f) => (await import(join(akar, 'tests/e2e', f))).default))).flat();
const hasil = await Promise.all(kasus.map(async (k) => { const t = Date.now(), galat = []; try { await k.jalan({ chromium, url, galat }); } catch (e) { galat.push(String(e.message).split('\n').slice(0, 6).join(' | ')); } return { nama: k.nama, lulus: !galat.length, ms: Date.now() - t, galat }; }));
server.close();
for (const h of hasil) console.log(`${h.lulus ? 'LULUS' : 'GAGAL'} ${h.nama} (${h.ms} ms)${h.galat.map((g) => `\n   ${g}`).join('')}`);
process.exitCode = hasil.every((h) => h.lulus) ? 0 : 1;
