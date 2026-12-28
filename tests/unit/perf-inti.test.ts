import { expect, it } from 'vitest';
import { bukuDari, Sesi } from '@/inti/sesi';
it('10.000 baris: muat, ubah satu nilai, COUNTIF banyak', () => {
  const o: Record<string, string | number> = {}; for (let i = 2; i <= 10001; i++) { o[`A${i}`] = `C${i % 7}`; o[`B${i}`] = i; o[`C${i}`] = `=B${i}*2`; o[`D${i}`] = i === 2 ? '=C2' : `=D${i - 1}+C${i}`; }
  o.F1 = '=SUM(C2:C10001)'; for (let i = 1; i <= 7; i++) o[`G${i}`] = `=SUMIF($A$2:$A$10001,"C${i - 1}",$C$2:$C$10001)`;
  let t = performance.now(); const s = new Sesi(bukuDari({ S: o })); const muat = performance.now() - t;
  t = performance.now(); s.jalankan({ t: 'isi', di: 'B2', ketik: '100' }); const ubah = performance.now() - t; const awal = s.nilai('F1');
  t = performance.now(); s.jalankan({ t: 'isi', di: 'B9000', ketik: '1' }); const ubah2 = performance.now() - t;
  console.log({ muat: Math.round(muat), ubah: Math.round(ubah), ubah2: Math.round(ubah2), awal }); expect(ubah).toBeLessThan(2000);
});
