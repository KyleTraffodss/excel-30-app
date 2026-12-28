import { simpanan, useStatusSimpan } from '../simpan';
import { Ikon } from './dasar';
export function StatusSimpan() {
  const s = useStatusSimpan();
  if (s.s === 'gagal') return <button type="button" className="status-simpan gagal" title={s.pesan} onClick={() => void simpanan.cobaLagi()}><Ikon nama="peringatan" /><span>{s.penuh ? 'Penyimpanan penuh' : 'Belum tersimpan'}. Coba lagi</span></button>;
  return <span className="status-simpan" role="status"><Ikon nama="simpan" /><span>{s.s === 'menyimpan' ? 'Menyimpan…' : 'Tersimpan'}</span></span>;
}
