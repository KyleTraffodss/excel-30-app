import { sel } from './alur-tamu.e2e.mjs';
import { readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';

export default [{ nama: 'CSV → PivotTable → slicer → grafik → XLSX → impor dan batalkan', jalan: async ({ chromium, url, galat }) => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') galat.push(m.text()); });
  const klik = (name) => p.getByRole('button', { name, exact: true }).click();
  const menu = async (name) => {
    await klik('Lainnya');
    await p.getByRole('menuitem', { name }).click();
  };
  const periksa = (a, n) => sel(p, a).filter({ hasText: n }).waitFor();
  try {
    await p.goto(url + '#/coba');
    await sel(p, 'A1').click();
    await menu(/^Impor atau ekspor/);
    await p.locator('input[type=file]').setInputFiles({ name: 'kota.csv', mimeType: 'text/csv', buffer: Buffer.from('Kota,Nilai\nSolo,5\nTegal,7\nSolo,3\n') });
    await klik('Impor CSV');
    await periksa('A2', 'Solo');
    await menu(/^PivotTable/);
    await p.getByLabel('Sumber, termasuk judul').fill('A1:B4');
    await p.getByLabel('Letakkan di sel').fill('D1');
    await p.getByLabel('Baris', { exact: true }).fill('Kota');
    await p.getByLabel('Bidang', { exact: true }).selectOption('Nilai');
    await klik('Buat pivot');
    await periksa('E4', '15');
    await menu(/^Penyaring pivot/);
    await p.getByLabel('Bidang', { exact: true }).selectOption('Kota');
    await klik('Tambah penyaring');
    await menu(/^Penyaring pivot/);
    await klik('Solo');
    await klik('Tutup');
    await periksa('E3', '8');
    await menu(/^Penyaring pivot/);
    await klik('Kosongkan saringan');
    await klik('Tutup');
    await periksa('E4', '15');
    await menu(/^Grafik dan PivotChart/);
    await p.getByLabel('Judul grafik').fill('Omzet tiap kota');
    await p.getByLabel('Sumber', { exact: true }).selectOption('p1');
    await klik('Buat grafik');
    await menu(/^Grafik dan PivotChart/);
    await p.getByRole('img', { name: 'Omzet tiap kota' }).waitFor();
    await klik('Tutup');
    await menu(/^Impor atau ekspor/);
    const [unduh] = await Promise.all([p.waitForEvent('download'), klik('Unduh XLSX')]);
    const data = await readFile(await unduh.path());
    assert.equal(data.subarray(0, 2).toString(), 'PK');
    await p.locator('input[type=file]').setInputFiles({ name: 'hasil.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: data });
    await klik('Ganti buku dengan XLSX');
    await p.getByRole('dialog').waitFor({ state: 'hidden' });
    await periksa('E4', '15');
    await klik('Batalkan');
    await periksa('E4', '15');
  } finally { await b.close(); }
} }];
