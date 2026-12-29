import { build } from 'esbuild';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const akar = fileURLToPath(new URL('..', import.meta.url));
await build({ absWorkingDir: akar, entryPoints: ['server/utama.ts'], outfile: 'server/dist/server.mjs', bundle: true, platform: 'node', format: 'esm', target: 'node22', alias: { '@': `${akar}src` }, legalComments: 'none', logLevel: 'info' });
const dist = join(akar, 'dist'), daftar = ['./'];
(function jelajah(d) {
  for (const nama of readdirSync(d)) {
    const p = join(d, nama), rel = relative(dist, p).split(sep).join('/');
    if (statSync(p).isDirectory()) jelajah(p);
    else if (rel !== 'sw.js' && rel !== 'index.html') daftar.push('./' + rel);
  }
})(dist);
const sw = join(dist, 'sw.js');
writeFileSync(sw, readFileSync(sw, 'utf8').replace('/* __DAFTAR_ASET__ */ []', JSON.stringify(daftar)));
console.log(`Service worker precache: ${daftar.length} aset`);
