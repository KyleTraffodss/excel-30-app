import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const axeSumber = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const RUTE = ['/', '/peta', '/kelas/h01-p1', '/kelas/h01-p1/a', '/coba', '/latihan', '/proyek', '/ulasan', '/ujian', '/analitik', '/kesalahan', '/pencapaian', '/profil', '/pengaturan', '/bantuan', '/pustaka'];

export default [{ nama: 'aksesibilitas: axe wcag2a/aa tanpa pelanggaran di HP dan desktop', jalan: async ({ chromium, url, galat }) => {
  const b = await chromium.launch();
  try {
    for (const [lebar, tinggi] of [[360, 800], [1366, 768]]) {
      const p = await b.newPage({ viewport: { width: lebar, height: tinggi } });
      p.setDefaultTimeout(12000);
      p.on('pageerror', (e) => galat.push(`${lebar}: ${e.message}`));
      try {
        for (const tema of ['terang', 'gelap']) {
          if (tema === 'gelap') {
            await p.goto(url + '#/pengaturan');
            await p.getByLabel('Tema').selectOption('gelap');
            await p.waitForFunction(() => document.documentElement.hasAttribute('data-gelap'));
          }
          for (const rute of RUTE) {
            await p.goto(url + '#' + rute);
            await p.waitForTimeout(300);
            await p.addScriptTag({ content: axeSumber });
            const hasil = await p.evaluate(async () => {
              const r = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] });
              return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 5).map((n) => ({ target: n.target, ringkas: (n.failureSummary ?? '').split('\n').slice(0, 2).join(' ') })) }));
            });
            for (const v of hasil) galat.push(`${lebar}px ${tema} ${rute} [${v.impact}] ${v.id}: ${v.help} :: ${v.nodes.map((n) => n.target.join(' ') + ' — ' + n.ringkas).join(' || ')}`);
          }
        }
      } finally { await p.close(); }
    }
  } finally { await b.close(); }
} }];
