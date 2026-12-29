import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buatServer } from './aplikasi';

const akar = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), dist = join(akar, 'dist');
const port = Number(process.env.PORT ?? 4173), alamat = process.env.HOST ?? '127.0.0.1', token = process.env.EXCEL30_TOKEN_PENILAI;
if (token !== undefined && token.length < 16) { console.error('EXCEL30_TOKEN_PENILAI minimal 16 karakter.'); process.exit(1); }
const batasMenit = process.env.EXCEL30_BATAS_MENIT === undefined ? undefined : Number(process.env.EXCEL30_BATAS_MENIT);
if (batasMenit !== undefined && (!Number.isInteger(batasMenit) || batasMenit < 1)) { console.error('EXCEL30_BATAS_MENIT harus bilangan bulat minimal 1.'); process.exit(1); }
const srv = buatServer({ dist, sumber: existsSync(join(dist, 'ujian')) ? join(dist, 'ujian') : join(akar, 'public', 'ujian'), kunci: join(akar, 'server', 'kunci'), data: process.env.EXCEL30_DATA ?? join(akar, 'server', 'data'), token, batasMenit });
srv.listen(port, alamat, () => console.log(`Excel 30 Hari berjalan di http://${alamat}:${port} • tinjauan penilai ${token ? 'aktif' : 'tidak aktif'}`));
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => { srv.close(() => process.exit(0)); srv.closeIdleConnections(); });
