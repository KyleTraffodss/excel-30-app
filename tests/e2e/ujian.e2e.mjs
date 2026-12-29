export default [{ nama: 'ujian mandiri: mulai, kumpulkan kosong, hasil tersimpan', jalan: async ({ chromium, url, galat }) => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => galat.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('status of 404') && !m.text().includes('interactive-widget')) galat.push(m.text()); });
  try {
    await p.goto(`${url}#/ujian`);
    await p.getByRole('heading', { name: 'Ujian akhir', exact: true }).waitFor();
    await p.getByRole('button', { name: 'Mulai ujian mandiri', exact: true }).click();
    await p.getByRole('button', { name: 'Kumpulkan', exact: true }).waitFor();
    await p.getByRole('gridcell').first().waitFor();
    await p.getByRole('button', { name: 'Kumpulkan', exact: true }).click();
    await p.getByRole('dialog').getByRole('button', { name: 'Ya, kumpulkan', exact: true }).click();
    await p.getByRole('heading', { name: /^Hasil varian [A-E]$/ }).waitFor();
    await p.getByText('Belum lulus', { exact: true }).waitFor();
    await p.getByText('/ 100').waitFor();
    await p.reload();
    await p.getByRole('heading', { name: /^Hasil varian [A-E]$/ }).waitFor();
    await p.getByRole('button', { name: /^Mulai ujian mandiri$/ }).waitFor();
  } finally { await b.close(); }
} }];
