import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LAYAR = { hp: { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true }, hp2: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, tablet: { viewport: { width: 768, height: 1024 }, hasTouch: true }, desktop: { viewport: { width: 1366, height: 768 } } };
const BATAS = ['firefox', 'webkit'].includes(process.env.EXCEL30_BROWSER ?? '') ? 20000 : 6000;
const pantau = (p, url, galat) => { p.setDefaultTimeout(BATAS); p.on('pageerror', (e) => galat.push(`pageerror ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('interactive-widget')) galat.push(`konsol ${m.text()}`); }); p.on('request', (r) => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) galat.push(`permintaan luar ${r.url()}`); }); return p; };
export const sel = (p, a) => p.getByRole('gridcell', { name: new RegExp(`^${a}(,|$)`) });
const isi = async (p, a, v) => { await sel(p, a).click(); await p.keyboard.type(v); await p.keyboard.press('Enter'); };
const tombol = (p, n) => p.getByRole('button', { name: n });
const lulus = async (p, langkah) => { await langkah(); await tombol(p, /^Periksa/).click(); await tombol(p, /Tugas berikut|Lanjut|Ke kuis|kuis/i).first().waitFor(); };
const tanpaGulir = async (p, galat, di) => { const l = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (l > 0) galat.push(`${di}: halaman melebar ${l}px`); };

const tamu = (nama) => ({ nama: `tamu baru → salah → perbaiki → tutup browser → lanjut (${nama})`, jalan: async ({ chromium, url, galat }) => {
  const dir = mkdtempSync(join(tmpdir(), 'e30-'));
  let c;
  try {
    c = await chromium.launchPersistentContext(dir, LAYAR[nama]); let p = pantau(await c.newPage(), url, galat);
    await p.goto(url); await tanpaGulir(p, galat, 'beranda'); await p.getByRole('link', { name: 'Mulai dari nol' }).click(); await p.waitForURL(/h01-p1/);
    await p.goto(`${url}#/kelas/h01-p1/a`); await isi(p, 'B1', '8000'); await tombol(p, /^Periksa/).click(); await p.getByText('baris yang menyimpan judul', { exact: false }).first().waitFor(); await tanpaGulir(p, galat, 'kelas');
    await tombol(p, /^Batalkan$/).first().click(); await sel(p, 'B1').filter({ hasText: 'Harga' }).waitFor(); await isi(p, 'B2', '8000');
    await p.waitForTimeout(600); await c.close();
    c = await chromium.launchPersistentContext(dir, LAYAR[nama]); p = pantau(await c.newPage(), url, galat); await p.goto(url); await p.getByRole('link', { name: /Lanjut/ }).first().click(); await p.waitForURL(/h01-p1\/a/);
    await sel(p, 'B2').filter({ hasText: 'Rp8.000' }).waitFor(); await lulus(p, async () => {}); await c.close();
  } finally { await c?.close(); rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); }
} });
const seluruhHari1 = { nama: 'hari 1: pelajaran 2–5 dan tugas bukti lulus lewat antarmuka', jalan: async ({ chromium, url, galat }) => {
  const b = await chromium.launch(); const tab = (p, n) => p.getByRole('tab', { name: n }).click(), ketuk = (p, a) => sel(p, a).click(), hapus = async (p, a) => { await ketuk(p, a); await p.keyboard.press('Delete'); }, z = (p) => p.keyboard.press('Control+z'), y = (p) => p.keyboard.press('Control+y');
  const T = {
    'h01-p2/a': (p) => tab(p, 'Minuman'), 'h01-p2/b': async (p) => { await tab(p, 'Kebersihan'); await isi(p, 'B2', '15.000'); }, 'h01-p2/c': (p) => isi(p, 'C3', '7'),
    'h01-p3/a': (p) => p.getByRole('columnheader', { name: /\bC\b/ }).click(), 'h01-p3/b': (p) => p.getByRole('columnheader', { name: /\bD\b/ }).click(), 'h01-p3/c': (p) => p.getByRole('rowheader', { name: /\b3\b/ }).first().click(),
    'h01-p4/a': (p) => ketuk(p, 'B2'), 'h01-p4/b': (p) => ketuk(p, 'D6'), 'h01-p4/c': (p) => isi(p, 'C4', '18'),
    'h01-p5/a': async (p) => { await isi(p, 'A3', 'Permen'); await z(p); }, 'h01-p5/b': (p) => isi(p, 'C1', 'Jumlah'), 'h01-p5/c': async (p) => { await hapus(p, 'B3'); await z(p); await y(p); },
    'h01-bukti': async (p) => { await isi(p, 'B2', 'Kopi'); await z(p); await isi(p, 'B2', 'Kopi'); },
  };
  const entri = Object.entries(T); for (let i = 0; i < entri.length; i += 3) await Promise.all(entri.slice(i, i + 3).map(async ([k, f]) => { const c = await b.newContext(LAYAR.desktop), p = pantau(await c.newPage(), url, galat); try { await p.goto(`${url}#/kelas/${k}`); await tombol(p, /^Periksa/).waitFor(); await f(p); await tombol(p, /^Periksa/).click(); await tombol(p, /^Periksa/).waitFor({ state: 'detached' }); } catch (e) { galat.push(`${k}: ${e.message.split('\n')[0]} :: ${(await p.locator('[role=status],[role=alert]').allInnerTexts()).join(' / ').slice(0, 200)}`); } await c.close(); })); await b.close();
} };
const rumus = { nama: 'SUM tetap benar saat input berubah (lembar bebas)', jalan: async ({ chromium, url, galat }) => {
  const b = await chromium.launch(), p = pantau(await b.newPage(LAYAR.desktop), url, galat); await p.goto(`${url}#/coba`); for (const [i, v] of ['12000', '8000', '5000', '15000', '10000'].entries()) await isi(p, `B${i + 2}`, v);
  await isi(p, 'B7', '=SUM(B2:B6)'); await sel(p, 'B7').filter({ hasText: '50000' }).waitFor(); await isi(p, 'B6', '27000'); await sel(p, 'B7').filter({ hasText: '67000' }).waitFor(); await b.close();
} };
export default [tamu('hp'), tamu('hp2'), tamu('tablet'), tamu('desktop'), seluruhHari1, rumus];
