/** Bukti Excel asli: ekspor XLSX dari aplikasi, hitung di Excel, ubah input di Excel, impor kembali. */
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize, resolve, sep } from 'node:path';

const akar = join(import.meta.dirname, '..'), dist = resolve(akar, 'dist');
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.csv': 'text/csv', '.json': 'application/json' };
const server = createServer(async (q, r) => {
  try {
    const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)), b = join(dist, p === sep ? 'index.html' : p);
    if (!b.startsWith(dist + sep)) return r.writeHead(404).end();
    const d = await readFile(b); r.writeHead(200, { 'content-type': JENIS[extname(b)] ?? 'application/octet-stream' }).end(d);
  } catch { r.writeHead(404).end(); }
});
const kandidat = [process.env.EXCEL30_PLAYWRIGHT, 'playwright', 'C:/Users/acera/AppData/Roaming/npm/node_modules/omniroute/node_modules/playwright'].filter(Boolean);
const lokal = createRequire(import.meta.url);
let pw; for (const k of kandidat) { try { pw = lokal(k); break; } catch { /* coba berikutnya */ } }
if (!pw) throw new Error('Playwright tidak ditemukan. Set EXCEL30_PLAYWRIGHT.');
const bukti = join(akar, 'bukti', 'excel');
await mkdir(bukti, { recursive: true });
const asal = join(bukti, 'aplikasi.xlsx'), diubah = join(bukti, 'excel-ubah.xlsx');
await rm(asal, { force: true }); await rm(diubah, { force: true });
await new Promise((y) => server.listen(0, '127.0.0.1', y));
const url = `http://127.0.0.1:${server.address().port}/`;
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
p.setDefaultTimeout(12000);
const galat = []; p.on('pageerror', (e) => galat.push(e.message));
const sel = (a) => p.getByRole('gridcell', { name: new RegExp(`^${a}(,|$)`) });
const isi = async (a, v) => { await sel(a).click(); await p.keyboard.type(v); await p.keyboard.press('Enter'); };
const menu = async (name) => { await p.getByRole('toolbar', { name: 'Alat lembar kerja' }).getByRole('button', { name: 'Lainnya' }).click(); await p.getByRole('menuitem', { name }).click(); };
try {
  await p.goto(url + '#/coba');
  await isi('A1', '10'); await isi('A2', '20'); await isi('A3', '=SUM(A1:A2)');
  await isi('B1', '=A1*2'); await isi('B2', '=IF(A1>=15,"besar","kecil")');
  await sel('A3').filter({ hasText: '30' }).waitFor();
  await menu(/^Impor atau ekspor/);
  const [unduh] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Unduh XLSX', exact: true }).click()]);
  await unduh.saveAs(asal);
  await p.getByRole('dialog').getByRole('button', { name: 'Tutup', exact: true }).last().click();
  const keluaran = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(akar, 'skrip', 'verifikasi-excel.ps1'), '-Buku', asal, '-Simpan', diubah], { encoding: 'utf8' });
  console.log(keluaran.trim());
  if (!keluaran.includes('EXCEL_OK')) throw new Error('Excel tidak mengonfirmasi perhitungan.');
  await menu(/^Impor atau ekspor/);
  await p.locator('input[type=file]').setInputFiles(diubah);
  await p.getByRole('button', { name: 'Ganti buku dengan XLSX', exact: true }).click();
  await p.getByRole('dialog').waitFor({ state: 'hidden' });
  await sel('A3').filter({ hasText: '35' }).waitFor();
  await sel('A3').click();
  const rumus = await p.getByLabel('Bilah rumus').inputValue();
  if (rumus.replace(/\s/g, '') !== '=SUM(A1:A2)') throw new Error(`Rumus A3 berubah setelah impor: ${rumus}`);
  await sel('B2').click();
  if (!(await p.getByLabel('Bilah rumus').inputValue()).includes('besar')) throw new Error('Rumus B2 tidak terbawa.');
  console.log('LULUS ekspor XLSX → dihitung dan diubah di Excel → impor kembali (A3=35, rumus utuh)');

  const ujianAsal = join(bukti, 'ujian-aplikasi.xlsx'), ujianUbah = join(bukti, 'ujian-excel.xlsx');
  await rm(ujianAsal, { force: true }); await rm(ujianUbah, { force: true });
  await p.goto(url + '#/ujian');
  await p.getByRole('button', { name: 'Mulai ujian mandiri', exact: true }).click();
  await p.getByRole('button', { name: 'Kumpulkan', exact: true }).waitFor();
  await menu(/^Impor atau ekspor/);
  const [unduhUjian] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Unduh XLSX', exact: true }).click()]);
  await unduhUjian.saveAs(ujianAsal);
  await p.getByRole('dialog').getByRole('button', { name: 'Tutup', exact: true }).last().click();
  const keluaranUjian = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(akar, 'skrip', 'verifikasi-excel-ujian.ps1'), '-Buku', ujianAsal, '-Simpan', ujianUbah], { encoding: 'utf8' });
  console.log(keluaranUjian.trim());
  if (!keluaranUjian.includes('EXCEL_UJIAN_OK')) throw new Error('Excel tidak mengonfirmasi buku ujian.');
  const jumlah = /sumQty=(\d+)/.exec(keluaranUjian)?.[1];
  if (!jumlah) throw new Error('Jumlah qty dari Excel tidak terbaca.');
  await menu(/^Impor atau ekspor/);
  await p.locator('input[type=file]').setInputFiles(ujianUbah);
  await p.getByRole('button', { name: 'Ganti buku dengan XLSX', exact: true }).click();
  await p.getByRole('dialog').waitFor({ state: 'hidden' });
  await p.getByRole('tab', { name: 'Jawaban', exact: true }).click();
  await sel('B11').filter({ hasText: jumlah }).waitFor();
  console.log(`LULUS buku ujian 8 lembar diekspor → dihitung di Excel → impor kembali (Jawaban!B11=${jumlah})`);
  if (galat.length) throw new Error(galat.join(' | '));
} finally { await b.close(); server.close(); }
