export default [{ nama: 'pusat latihan: satu tantangan diselesaikan lewat lembar', jalan: async ({ chromium, url, galat }) => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !m.text().includes('interactive-widget') && galat.push(m.text()));
  try {
    await p.goto(`${url}#/latihan`);
    await p.getByRole('link', { name: /^1\. .*Hitung omzet/ }).click();
    await p.waitForURL(/latihan\/kerja\/t-001/);
    await p.getByRole('gridcell', { name: /^F2(,|$)/ }).click();
    await p.keyboard.type('=B2*C2');
    await p.keyboard.press('Enter');
    await p.getByRole('button', { name: 'Periksa', exact: true }).click();
    await p.getByText('Benar.', { exact: true }).waitFor();
    await p.goto(`${url}#/latihan`);
    await p.getByRole('link', { name: /^1\. .*Hitung omzet/ }).getByText('Selesai').waitFor();
  } finally { await b.close(); }
} }];
