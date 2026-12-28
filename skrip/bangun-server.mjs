import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const akar = fileURLToPath(new URL('..', import.meta.url));
await build({ absWorkingDir: akar, entryPoints: ['server/utama.ts'], outfile: 'server/dist/server.mjs', bundle: true, platform: 'node', format: 'esm', target: 'node22', alias: { '@': `${akar}src` }, legalComments: 'none', logLevel: 'info' });
