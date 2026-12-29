/** Jalur papan ketik tanpa tetikus dan sentuhan seluler; melengkapi pemeriksaan axe. */
import { strict as assert } from 'node:assert';

export default [
  { nama: 'papan ketik: Tab masuk grid, panah, F2, Enter, Ctrl+Z, dan pohon aksesibilitas', jalan: async ({ chromium, url, galat }) => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 768 } });
    p.setDefaultTimeout(12000);
    p.on('pageerror', (e) => galat.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('interactive-widget')) galat.push(m.text()); });
    try {
      await p.goto(`${url}#/coba`);
      await p.getByRole('grid', { name: /lembar/ }).waitFor();
      const aktif = async () => p.evaluate(() => { const e = document.activeElement; return { id: e?.id ?? '', peran: e?.getAttribute('role') ?? '', label: e?.getAttribute('aria-label') ?? '' }; });
      let kini = await aktif();
      for (let i = 0; i < 80 && kini.peran !== 'gridcell'; i++) { await p.keyboard.press('Tab'); kini = await aktif(); }
      assert.equal(kini.peran, 'gridcell', 'Tab tidak pernah mencapai sel grid.');
      const awal = /^sel-(\d+)-(\d+)$/.exec(kini.id);
      assert.ok(awal, `Sel aktif tanpa id yang dikenal: ${kini.id}`);
      const baris = Number(awal[1]), kolom = Number(awal[2]);
      assert.match(kini.label, new RegExp(`^${kini.label.split(',')[0]}, kosong$`));
      await p.keyboard.press('ArrowRight');
      kini = await aktif(); assert.equal(kini.id, `sel-${baris}-${kolom + 1}`);
      const alamat = kini.label.split(',')[0];
      await p.keyboard.press('F2');
      await p.getByLabel(`Isi sel ${alamat}`).fill('10');
      await p.keyboard.press('Enter');
      await p.waitForFunction((id) => document.querySelector(id)?.getAttribute('aria-label')?.includes('10') === true, `#sel-${baris}-${kolom + 1}`);
      kini = await aktif(); assert.equal(kini.id, `sel-${baris + 1}-${kolom + 1}`, 'Enter harus turun ke baris berikutnya.');
      await p.keyboard.type('20');
      await p.keyboard.press('Enter');
      await p.waitForFunction((id) => document.querySelector(id)?.getAttribute('aria-label')?.includes('20') === true, `#sel-${baris + 1}-${kolom + 1}`);
      await p.keyboard.press('Control+z');
      await p.waitForFunction((id) => document.querySelector(id)?.getAttribute('aria-label')?.includes('kosong') === true, `#sel-${baris + 1}-${kolom + 1}`);
      const pohon = await p.locator('main').ariaSnapshot(), setelah = await aktif();
      assert.match(pohon, /grid/);
      assert.ok(pohon.includes(`"${alamat}, 10, angka"`));
      assert.ok(pohon.includes(`"${setelah.label.split(',')[0]}, kosong"`));
    } finally { await b.close(); }
  } },
  { nama: 'sentuh HP: ketuk sel dan bilah rumus untuk mengisi A1', jalan: async ({ chromium, url, galat }) => {
    const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage();
    p.setDefaultTimeout(12000);
    p.on('pageerror', (e) => galat.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('interactive-widget')) galat.push(m.text()); });
    try {
      await p.goto(`${url}#/coba`);
      await p.getByRole('grid', { name: /lembar/ }).waitFor();
      await p.locator('#sel-0-0').tap();
      await p.getByLabel('Bilah rumus').tap();
      await p.getByLabel('Bilah rumus').fill('=1+2');
      await p.getByLabel('Bilah rumus').press('Enter');
      await p.waitForFunction(() => document.querySelector('#sel-0-0')?.getAttribute('aria-label')?.includes('3') === true);
      const label = await p.locator('#sel-0-0').getAttribute('aria-label');
      assert.match(label ?? '', /A1, 3, angka/);
    } finally { await c.close(); await b.close(); }
  } },
];
