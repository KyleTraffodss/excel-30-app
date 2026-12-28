import { susun } from './awal';
import { pel, predikat } from './keputusan';

export default susun(9,'Pengajar mengelompokkan nilai kursus. Nilai yang tepat di ambang harus diperlakukan sama untuk semua peserta.',
  [pel(0),pel(1),pel(2),pel(3),pel(4)],predikat,['Apa beda > dan >=?', 'Nilai mana yang paling penting diuji saat syarat berubah?']);
