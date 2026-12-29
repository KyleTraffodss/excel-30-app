export default [{ nama: 'ulasan: tugas terbantu masuk hari ini, selesai lewat lembar ulasan, jadwal bergeser', jalan: async ({ chromium, url, galat }) => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('interactive-widget')) galat.push(m.text()); });
  const sel = (a) => p.getByRole('gridcell', { name: new RegExp(`^${a}(,|$)`) });
  const isi = async (a, v) => { await sel(a).click(); await p.keyboard.type(v); await p.keyboard.press('Enter'); };
  try {
    await p.goto(`${url}#/kelas/h01-p1/a`);
    await sel('B1').waitFor();
    await p.getByRole('button', { name: 'Buka petunjuk pertama', exact: true }).click();
    await p.getByRole('button', { name: 'Petunjuk 2 dari 5', exact: true }).click();
    await p.getByRole('button', { name: 'Petunjuk 3 dari 5', exact: true }).click();
    await isi('B2', '8000');
    await p.getByRole('button', { name: /^Periksa/ }).click();
    await p.getByRole('button', { name: /Tugas berikut|Lanjut|Ke kuis|kuis/i }).first().waitFor();
    await p.goto(`${url}#/ulasan`);
    await p.getByRole('heading', { name: 'Hari ini · 1 latihan', exact: true }).waitFor();
    await p.getByRole('link', { name: /Hari 1 · / }).click();
    await sel('B2').waitFor();
    await isi('B2', '8000');
    await p.getByRole('button', { name: /^Periksa/ }).click();
    await p.getByRole('button', { name: 'Lihat jadwal', exact: true }).waitFor();
    await p.waitForTimeout(800);
    await p.getByRole('button', { name: 'Lihat jadwal', exact: true }).click();
    await p.getByText('Hari ini · 0 latihan', { exact: true }).waitFor();
    await p.getByRole('heading', { name: 'Berikutnya' }).waitFor();
  } finally { await b.close(); }
} }];
