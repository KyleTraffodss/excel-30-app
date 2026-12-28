import { useMemo, useState } from 'react';
import { hurufKolom, namaArea, wajibArea } from '@/inti/alamat';
import { keTeks } from '@/inti/nilai';
import { Ikon, Tombol } from '../komponen/dasar';
import { Menu } from '../komponen/Menu';
import type { KendaliGrid } from './kendali';
import { PERINTAH, SEMUA_ALAT, urutkan, type IdAlat, type Perintah } from './perintah';

type Di = { x: number; y: number; atas?: number };
interface P { c: KendaliGrid; di: Di; onTutup: () => void }
export function ButirMenu({ c, p, onTutup }: { c: KendaliGrid; p: Perintah; onTutup: () => void }) {
  return <button type="button" role="menuitem" onClick={() => { onTutup(); if (!c.selesai()) return; p.jalan(c); if (!p.tanpaFokus) { c.mintaFokus++; c.kabari(); } }}><Ikon nama={p.ikon} /><span>{p.label}</span>{p.pintas && <kbd>{p.pintas}</kbd>}</button>;
}
export function MenuKonteks({ c, di, onTutup }: P) {
  return <Menu di={di} onTutup={onTutup} label="Perintah untuk sel terpilih">{SEMUA_ALAT.map((a) => PERINTAH[a].isi.filter((p) => p.konteks)).filter((x) => x.length).map((x, i) => <div key={i} role="group" className="menu-kelompok">{x.map((p) => <ButirMenu key={p.label} c={c} p={p} onTutup={onTutup} />)}</div>)}</Menu>;
}
export function MenuLainnya({ c, di, onTutup, alat }: P & { alat: IdAlat[] }) {
  return <Menu di={di} onTutup={onTutup} label="Alat lainnya">{alat.filter((a) => PERINTAH[a].isi.length).map((a) => <div key={a} role="group" aria-label={PERINTAH[a].judul} className="menu-kelompok"><p className="menu-judul" aria-hidden="true">{PERINTAH[a].judul}</p>{PERINTAH[a].isi.map((p) => <ButirMenu key={p.label} c={c} p={p} onTutup={onTutup} />)}</div>)}</Menu>;
}
export function MenuPilihan({ c, di, onTutup, pilihan }: P & { pilihan: string[] }) {
  const kini = keTeks(c.l.nilai(c.aktif.b, c.aktif.k));
  return <Menu di={di} onTutup={onTutup} label="Pilihan isian" peran="listbox"><div className="menu-kelompok">{pilihan.map((t) => <button type="button" key={t} role="option" aria-selected={t === kini} {...(t === kini ? { 'data-awal': '' } : {})} onClick={() => { c.jalankan({ t: 'isi', di: c.sesi.pilihan.di, ketik: t, lokal: true }); onTutup(); }}><span>{t}</span>{t === kini && <Ikon nama="centang" />}</button>)}</div></Menu>;
}
export function MenuSaring({ c, di, onTutup, k }: P & { k: number }) {
  const l = c.l, h = hurufKolom(k), f = l.meta.filter, tb = l.meta.tabel.find((t) => { const r = wajibArea(t.area); return c.aktif.b >= 0 && k >= r.k1 && k <= r.k2; }), area = f?.area ?? tb?.area ?? namaArea(c.areaData()), r = wajibArea(area);
  const nilai = useMemo(() => { const s = new Set<string>(), akhir = r.b2 - (!f && tb?.total ? 1 : 0); for (let b = r.b1 + 1; b <= Math.min(akhir, l.maksB); b++) s.add(keTeks(l.nilai(b, k))); return [...s].sort((a, b) => a.localeCompare(b, 'id', { numeric: true })); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ada = f?.syarat[h], [pilih, setPilih] = useState<Set<string>>(() => new Set(ada?.jenis === 'daftar' ? nilai.filter((n) => ada.nilai.some((x) => x.toLowerCase() === n.toLowerCase())) : nilai)), [cari, setCari] = useState('');
  const tampil = nilai.filter((n) => n.toLowerCase().includes(cari.toLowerCase())), semua = tampil.length > 0 && tampil.every((n) => pilih.has(n));
  const ubah = (n: string[], ya: boolean): void => setPilih((p) => { const s = new Set(p); n.forEach((x) => (ya ? s.add(x) : s.delete(x))); return s; });
  const terapkan = (): void => { const syarat = { ...f?.syarat }; if (pilih.size === nilai.length) delete syarat[h]; else syarat[h] = { jenis: 'daftar', nilai: [...pilih] }; c.jalankan({ t: 'filter', di: area, syarat }); onTutup(); };
  return (
    <Menu di={di} onTutup={onTutup} label={`Saring kolom ${keTeks(l.nilai(r.b1, k)) || h}`} peran="dialog">
      <div className="menu-kelompok"><button type="button" onClick={() => { urutkan(c, 'naik', k); onTutup(); }}><Ikon nama="urutNaik" /><span>Urutkan naik</span></button><button type="button" onClick={() => { urutkan(c, 'turun', k); onTutup(); }}><Ikon nama="urutTurun" /><span>Urutkan turun</span></button></div>
      <div className="menu-saring">
        {nilai.length > 7 && <input type="text" className="masukan" placeholder="Cari nilai" aria-label="Cari nilai" value={cari} onChange={(e) => setCari(e.target.value)} />}
        <label className="pilihan"><input type="checkbox" checked={semua} onChange={(e) => ubah(tampil, e.target.checked)} /><b>Pilih semua</b></label>
        <div className="daftar-nilai">{tampil.slice(0, 300).map((n) => <label key={n} className="pilihan"><input type="checkbox" checked={pilih.has(n)} onChange={(e) => ubah([n], e.target.checked)} /><span>{n === '' ? '(Kosong)' : n}</span></label>)}</div>
        <div className="dialog-aksi"><Tombol onClick={onTutup}>Batal</Tombol><Tombol rupa="utama" disabled={!pilih.size} onClick={terapkan}>Terapkan</Tombol></div>
      </div>
    </Menu>
  );
}
