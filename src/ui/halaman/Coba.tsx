import { useEffect, useState } from 'react';
import { bukuDari, Sesi } from '@/inti/sesi';
import { Memuat, Pesan, Tombol } from '../komponen/dasar';
import { StatusSimpan } from '../komponen/StatusSimpan';
import { KendaliGrid, RuangKerja } from '../grid/RuangKerja';
import { simpanan, useRegional } from '../simpan';
import '../gaya/kelas.css';

const ID = 'playground:utama', kosong = () => bukuDari({ Lembar1: {} });
export default function Coba() {
  const r = useRegional(), [c, setC] = useState<KendaliGrid | null>(null), [lama, setLama] = useState<KendaliGrid | null>(null), [konflik, setKonflik] = useState(false), [muat, setMuat] = useState(0);
  useEffect(() => { let hidup = true; void simpanan.pekerjaan(ID).catch(() => null).then((p) => { if (hidup) setC(new KendaliGrid(new Sesi(p?.buku ?? kosong(), { regional: r }))); }); return () => { hidup = false; }; }, [r, muat]);
  useEffect(() => simpanan.saatKonflik((id) => { if (id === ID) { setKonflik(true); setMuat((n) => n + 1); } }), []);
  useEffect(() => {
    if (!c) return; const s = c.sesi; const simpan = (segera = false): void => { void simpanan.simpanPekerjaan(ID, s.keBuku(), undefined, segera); };
    const lepas = s.dengar(() => { if (s.jejak.at(-1)?.t !== 'pilih') simpan(); }); const sembunyi = (): void => { if (document.visibilityState === 'hidden' && s.versi) simpan(true); }; document.addEventListener('visibilitychange', sembunyi);
    return () => { c.selesai(); lepas(); document.removeEventListener('visibilitychange', sembunyi); };
  }, [c]);
  if (!c) return <Memuat />;
  const ganti = (k: KendaliGrid): void => { setC(k); void simpanan.simpanPekerjaan(ID, k.sesi.keBuku(), undefined, true); };
  return (
    <div className="lembar-bebas">
      <div className="antara kepala-bebas"><h1>Lembar bebas</h1><div className="deret"><StatusSimpan />{lama ? <Tombol ikon="urungkan" onClick={() => { ganti(lama); setLama(null); }}>Kembalikan isi tadi</Tombol> : <Tombol ikon="lagi" onClick={() => { c.selesai(); setLama(c); ganti(new KendaliGrid(new Sesi(kosong(), { regional: r }))); }}>Kosongkan</Tombol>}</div></div>
      {konflik && <Pesan jenis="peringatan" umumkan><p>Lembar ini juga diubah di tab lain. Versi terbarunya sudah dimuat; perubahan di sini yang bentrok disimpan sebagai salinan.</p><div><Tombol onClick={() => setKonflik(false)}>Mengerti</Tombol></div></Pesan>}
      <RuangKerja kendali={c} label="Lembar bebas" />
    </div>
  );
}
