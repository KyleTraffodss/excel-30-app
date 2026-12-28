import { susun } from './awal';
import { bersyarat as p, tim } from './syarat';

export default susun(12,'Supervisor ingin mengetahui banyak orang terlambat dan lama keterlambatan mereka. Pegawai tepat waktu dicatat nol menit.',[p(5),p(6),p(7),p(8),p(9)],tim,['Siapa saja yang masuk penyebut?', 'Apa yang terjadi jika semua orang tepat waktu?']);
