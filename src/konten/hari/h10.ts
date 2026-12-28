import { susun } from './awal';
import { pel, keputusanAkhir } from './keputusan';
import { hitung } from './rumus';

export default susun(10,'Panitia beasiswa latihan memiliki syarat kehadiran wajib dan jalur khusus untuk menggantikan syarat nilai.',
  [pel(5),pel(6),pel(7),pel(8),pel(9)],hitung(keputusanAkhir()),['Apa yang boleh digantikan oleh jalur khusus?', 'Bagaimana membuktikan peserta dengan kehadiran rendah tetap ditolak?']);
