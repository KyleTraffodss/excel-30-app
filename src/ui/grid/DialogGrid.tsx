import { useState, type ReactNode } from 'react';
import { hurufKolom, namaArea, uraiArea } from '@/inti/alamat';
import type { OpBanding, Validasi } from '@/inti/model';
import { keTeks } from '@/inti/nilai';
import { LEBAR_BAWAAN } from '@/penilai/cek';
import { Dialog, Tombol } from '../komponen/dasar';
import type { KendaliGrid } from './kendali';
import { DialogPivot, DialogGrafik, DialogSlicer, DialogSorot, DialogNama } from './Analisis';
import { DialogBerkas } from './DialogBerkas';

const WARNA = [['Hitam', '#22282a'], ['Merah', '#a8321f'], ['Jingga', '#9a5a00'], ['Hijau', '#0b6e4f'], ['Biru', '#1c5fc4'], ['Ungu', '#7a3fb0']] as const;
const LATAR = [['Kuning', '#fff2b8'], ['Hijau muda', '#d6f0e1'], ['Biru muda', '#dbe8fb'], ['Merah muda', '#fbdcd4'], ['Abu-abu', '#e6e4dc'], ['Hijau tua', '#0b6e4f']] as const;
export function DialogGrid({ c }: { c: KendaliGrid }) {
  const tutup = (): void => c.bukaDialog(null);
  switch (c.dialog) {
    case 'pivot': return <DialogPivot c={c} />;
    case 'berkas': return <DialogBerkas c={c} />;
    case 'grafik': return <DialogGrafik c={c} />;
    case 'slicer': return <DialogSlicer c={c} />;
    case 'sorot': return <DialogSorot c={c} />;
    case 'nama': return <DialogNama c={c} />;
    case 'warna': return <Bingkai judul="Warna" c={c}><Warna c={c} /></Bingkai>;
    case 'batas': return <Bingkai judul="Garis tepi" c={c}><div className="deret">{([['Semua sisi', { atas: true, bawah: true, kiri: true, kanan: true }], ['Bawah saja', { bawah: true }], ['Atas saja', { atas: true }], ['Tanpa garis', { atas: false, bawah: false, kiri: false, kanan: false }]] as const).map(([n, batas]) => <Tombol key={n} onClick={() => { c.gaya({ batas }); tutup(); }}>{n}</Tombol>)}</div></Bingkai>;
    case 'lebar': return <Ukuran c={c} sumbu="kolom" />;
    case 'tinggi': return <Ukuran c={c} sumbu="baris" />;
    case 'urut': return <Urut c={c} />;
    case 'tabel': return <Tabel c={c} />;
    case 'validasi': return <Aturan c={c} />;
    case 'cari': return <Cari c={c} />;
    case 'lembarNama': return <NamaLembar c={c} />;
    default: return null;
  }
}
function Bingkai({ c, judul, children, ok, jalan }: { c: KendaliGrid; judul: string; children: ReactNode; ok?: string; jalan?: () => boolean }) {
  const tutup = (): void => c.bukaDialog(null);
  return <Dialog buka judul={judul} onTutup={tutup}><form className="tumpuk" onSubmit={(e) => { e.preventDefault(); if (jalan?.()) tutup(); }}>{children}{c.pesan?.jenis === 'bahaya' && <p role="alert" className="teks-bahaya">{c.pesan.teks}</p>}{ok && <div className="dialog-aksi"><Tombol onClick={tutup}>Batal</Tombol><Tombol rupa="utama" type="submit">{ok}</Tombol></div>}</form></Dialog>;
}
function Warna({ c }: { c: KendaliGrid }) {
  const baris = (judul: string, d: readonly (readonly [string, string])[], n: 'warna' | 'latar'): ReactNode => <fieldset className="contoh-warna"><legend>{judul}</legend>{d.map(([nama, w]) => <button type="button" key={w} aria-label={nama} title={nama} aria-pressed={c.gayaAktif[n] === w} style={{ background: w }} onClick={() => { c.gaya({ [n]: w }); c.bukaDialog(null); }} />)}<Tombol rupa="polos" onClick={() => { c.gaya({ [n]: '' }); c.bukaDialog(null); }}>Bawaan</Tombol></fieldset>;
  return <>{baris('Isi sel', LATAR, 'latar')}{baris('Tulisan', WARNA, 'warna')}</>;
}
function Ukuran({ c, sumbu }: { c: KendaliGrid; sumbu: 'kolom' | 'baris' }) {
  const a = c.areaTerbatas(), kol = sumbu === 'kolom', [v, setV] = useState(String((kol ? c.l.meta.lebar[a.k1] : c.l.meta.tinggi[a.b1]) ?? (kol ? LEBAR_BAWAAN : 25)));
  return <Bingkai c={c} judul={kol ? 'Lebar kolom' : 'Tinggi baris'} ok="Terapkan" jalan={() => { const px = Number(v); if (!px) return false; if (kol) return c.jalankan({ t: 'lebarKolom', kolom: `${hurufKolom(a.k1)}:${hurufKolom(a.k2)}`, px }).ok; for (let b = a.b1; b <= Math.min(a.b2, a.b1 + 200); b++) c.jalankan({ t: 'tinggiBaris', baris: b + 1, px }); return true; }}><label className="medan">{kol ? `Kolom ${hurufKolom(a.k1)}${a.k2 > a.k1 ? ` sampai ${hurufKolom(a.k2)}` : ''}` : `Baris ${a.b1 + 1}${a.b2 > a.b1 ? ` sampai ${a.b2 + 1}` : ''}`}<input type="number" min={kol ? 24 : 16} max={kol ? 600 : 400} value={v} onChange={(e) => setV(e.target.value)} /><small>Dalam piksel layar.</small></label></Bingkai>;
}
function Urut({ c }: { c: KendaliGrid }) {
  const [a] = useState(() => c.areaData()), [kepala, setKepala] = useState(true), [kunci, setKunci] = useState<{ kolom: string; arah: 'naik' | 'turun' }[]>([{ kolom: hurufKolom(Math.min(Math.max(c.aktif.k, a.k1), a.k2)), arah: 'naik' }]);
  const kolom = Array.from({ length: a.k2 - a.k1 + 1 }, (_, i) => hurufKolom(a.k1 + i)), ubah = (i: number, u: Partial<(typeof kunci)[0]>): void => setKunci((x) => x.map((y, j) => (i === j ? { ...y, ...u } : y)));
  return <Bingkai c={c} judul="Urutkan bertingkat" ok="Urutkan" jalan={() => c.jalankan({ t: 'urut', di: namaArea(a), kunci, kepala }).ok}><p>Area <code>{namaArea(a)}</code> diurutkan utuh, jadi pasangan datanya tidak terpisah.</p><label className="pilihan"><input type="checkbox" checked={kepala} onChange={(e) => setKepala(e.target.checked)} />Baris pertama adalah judul</label>{kunci.map((x, i) => <div className="deret" key={i}><select className="masukan" style={{ flex: 2 }} aria-label={i ? `Lalu menurut kolom` : 'Menurut kolom'} value={x.kolom} onChange={(e) => ubah(i, { kolom: e.target.value })}>{kolom.map((k, j) => <option key={k} value={k}>{kepala ? keTeks(c.l.nilai(a.b1, a.k1 + j)) || `Kolom ${k}` : `Kolom ${k}`}</option>)}</select><select className="masukan" style={{ flex: 1 }} aria-label="Arah" value={x.arah} onChange={(e) => ubah(i, { arah: e.target.value as 'naik' | 'turun' })}><option value="naik">Naik</option><option value="turun">Turun</option></select></div>)}{kunci.length < 3 && <Tombol rupa="polos" ikon="plus" onClick={() => setKunci((x) => [...x, { kolom: kolom.find((k) => !x.some((y) => y.kolom === k)) ?? kolom[0]!, arah: 'naik' }])}>Tambah tingkat</Tombol>}</Bingkai>;
}
function Tabel({ c }: { c: KendaliGrid }) {
  const [area, setArea] = useState(() => namaArea(c.areaData())), [nama, setNama] = useState(`Tabel${c.sesi.mesin.lembar.reduce((n, l) => n + l.meta.tabel.length, 1)}`);
  return <Bingkai c={c} judul="Jadikan tabel" ok="Buat tabel" jalan={() => { if (!uraiArea(area)) { c.pesan = { teks: 'Tulis area seperti A1:C10.', jenis: 'bahaya' }; c.kabari(); return false; } return c.jalankan({ t: 'tabel', di: area, nama }).ok; }}><label className="medan">Area, termasuk judul<input value={area} onChange={(e) => setArea(e.target.value)} /></label><label className="medan">Nama tabel<input value={nama} onChange={(e) => setNama(e.target.value)} /><small>Tanpa spasi, misalnya Penjualan.</small></label></Bingkai>;
}
const JENIS: [Validasi['jenis'], string][] = [['daftar', 'Pilih dari daftar'], ['bulat', 'Bilangan bulat'], ['desimal', 'Angka'], ['tanggal', 'Tanggal'], ['panjang', 'Panjang teks']];
const OP: [OpBanding, string][] = [['antara', 'antara'], ['>=', 'minimal'], ['<=', 'maksimal'], ['=', 'sama dengan'], ['<>', 'selain']];
function Aturan({ c }: { c: KendaliGrid }) {
  const lama = c.validasiAktif(), [v, setV] = useState<Validasi>(() => ({ jenis: 'daftar', a: '', op: 'antara', bolehKosong: true, ...lama, di: c.sesi.pilihan.area })), ubah = (u: Partial<Validasi>): void => setV((x) => ({ ...x, ...u }));
  return (
    <Bingkai c={c} judul={`Aturan isian ${v.di}`} ok="Pasang" jalan={() => { if (!v.a.trim()) { c.pesan = { teks: 'Isi dulu pilihan atau batasnya.', jenis: 'bahaya' }; c.kabari(); return false; } const { b, op, ...x } = v; return c.jalankan({ t: 'validasi', aturan: { ...x, ...(x.jenis === 'daftar' ? {} : { op: op ?? 'antara', ...(op === 'antara' && b ? { b } : {}) }) } }).ok; }}>
      <label className="medan">Yang boleh diisi<select value={v.jenis} onChange={(e) => ubah({ jenis: e.target.value as Validasi['jenis'], a: '' })}>{JENIS.map(([j, n]) => <option key={j} value={j}>{n}</option>)}</select></label>
      {v.jenis === 'daftar' ? <label className="medan">Pilihan<input value={v.a} onChange={(e) => ubah({ a: e.target.value })} placeholder="Lunas, Tempo" /><small>Pisahkan dengan koma, atau tulis area seperti =$F$2:$F$4.</small></label>
        : <div className="deret"><select className="masukan" style={{ flex: 1 }} aria-label="Pembanding" value={v.op ?? 'antara'} onChange={(e) => ubah({ op: e.target.value as OpBanding })}>{OP.map(([o, n]) => <option key={o} value={o}>{n}</option>)}</select><input className="masukan" style={{ flex: 1 }} aria-label="Batas" value={v.a} onChange={(e) => ubah({ a: e.target.value })} />{(v.op ?? 'antara') === 'antara' && <input className="masukan" style={{ flex: 1 }} aria-label="Batas atas" value={v.b ?? ''} onChange={(e) => ubah({ b: e.target.value })} />}</div>}
      <label className="medan">Pesan saat isiannya ditolak<input value={v.pesanGalat ?? ''} onChange={(e) => ubah({ pesanGalat: e.target.value })} /></label>
      <label className="medan">Petunjuk saat sel dipilih<input value={v.pesanInput ?? ''} onChange={(e) => ubah({ pesanInput: e.target.value })} /></label>
      {lama && <Tombol rupa="bahaya" onClick={() => { c.jalankan({ t: 'hapusValidasi', di: c.sesi.pilihan.area }); c.bukaDialog(null); }}>Hapus aturan</Tombol>}
    </Bingkai>
  );
}
function Cari({ c }: { c: KendaliGrid }) {
  const [cari, setCari] = useState(''), [ganti, setGanti] = useState(''), [persis, setPersis] = useState(false), a = c.area, satu = a.b1 === a.b2 && a.k1 === a.k2;
  return <Bingkai c={c} judul="Cari dan ganti" ok="Ganti semua" jalan={() => !!cari && c.jalankan({ t: 'cariGanti', cari, ganti, persis, ...(satu ? {} : { di: c.sesi.pilihan.area }) }).ok}><p className="redup">{satu ? 'Berlaku untuk seluruh lembar ini.' : `Berlaku untuk ${c.sesi.pilihan.area}.`} Hanya teks yang diganti; rumus tidak disentuh.</p><label className="medan">Cari<input value={cari} onChange={(e) => setCari(e.target.value)} /></label><label className="medan">Ganti dengan<input value={ganti} onChange={(e) => setGanti(e.target.value)} /></label><label className="pilihan"><input type="checkbox" checked={persis} onChange={(e) => setPersis(e.target.checked)} />Bedakan huruf besar dan kecil</label></Bingkai>;
}
function NamaLembar({ c }: { c: KendaliGrid }) {
  const [nama, setNama] = useState(c.l.nama);
  return <Bingkai c={c} judul="Ganti nama lembar" ok="Simpan" jalan={() => nama === c.l.nama || c.jalankan({ t: 'lembarNama', dari: c.l.nama, nama: nama.trim() }).ok}><label className="medan">Nama lembar<input value={nama} maxLength={31} onChange={(e) => setNama(e.target.value)} onFocus={(e) => e.target.select()} /></label></Bingkai>;
}
