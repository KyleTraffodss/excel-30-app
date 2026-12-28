import { useState, type ReactNode } from 'react';
import { alamat, didalam, namaArea, pecahLembar, uraiArea, wajibArea, kutipLembar } from '@/inti/alamat';
import type { Aksi } from '@/inti/aksi';
import { dariJSON, keTeks } from '@/inti/nilai';
import type { FormatBersyarat, Grafik, Pivot, Ringkas } from '@/inti/model';
import { labelPivot } from '@/inti/pivot';
import { Dialog, Tombol } from '../komponen/dasar';
import type { KendaliGrid } from './kendali';
import { GambarGrafik } from './GambarGrafik';

type P = { c: KendaliGrid };
const daftar = (t: string): string[] => t.split(',').map((x) => x.trim()).filter(Boolean);
const idBaru = (jenis: string, ada: { id: string }[]): string => {
  let i = 1;
  while (ada.some((x) => x.id === jenis + i)) i++;
  return jenis + i;
};
function Form({ c, judul, aksi, children, ok = 'Terapkan' }: P & { judul: string; aksi: () => Aksi | string; children: ReactNode; ok?: string }) {
  const [galat, setGalat] = useState('');
  const tutup = (): void => c.bukaDialog(null);
  return <Dialog buka judul={judul} onTutup={tutup}>
    <form className="tumpuk" onSubmit={(e) => {
      e.preventDefault();
      const a = aksi();
      if (typeof a === 'string') return setGalat(a);
      const h = c.jalankan(a);
      if (h.ok) tutup();
      else setGalat(h.pesan ?? 'Periksa kembali isianmu.');
    }}>
      {children}
      {(galat || c.pesan?.jenis === 'bahaya') && <p role="alert" className="teks-bahaya">{galat || c.pesan?.teks}</p>}
      <div className="dialog-aksi"><Tombol onClick={tutup}>Tutup</Tombol><Tombol type="submit" rupa="utama">{ok}</Tombol></div>
    </form>
  </Dialog>;
}
function Isian({ label, nilai, ubah, contoh }: { label: string; nilai: string; ubah: (x: string) => void; contoh?: string }) {
  return <label className="medan">{label}<input value={nilai} placeholder={contoh} onChange={(e) => ubah(e.target.value)} /></label>;
}

export function DialogPivot({ c }: P) {
  const semua = c.l.meta.pivot;
  const [id, pilih] = useState(() => semua.find((x) => x.area && didalam(wajibArea(x.area), c.aktif.b, c.aktif.k))?.id ?? '');
  const lama = semua.find((x) => x.id === id);
  return <AturPivot key={id} c={c} lama={lama} pilih={pilih} />;
}
function AturPivot({ c, lama, pilih }: P & { lama?: Pivot; pilih: (id: string) => void }) {
  const a = c.areaData(), m = c.sesi.mesin;
  const [sumber, setSumber] = useState(lama?.sumber ?? namaArea(a));
  const [di, setDi] = useState(lama?.di ?? (a.b2 === a.b1 ? c.sesi.pilihan.di : alamat(a.b1, a.k2 + 2)));
  const [baris, setBaris] = useState(lama?.baris.join(', ') ?? ''), [kolom, setKolom] = useState(lama?.kolom.join(', ') ?? '');
  const [nilai, setNilai] = useState<Pivot['nilai']>(lama?.nilai ?? [{ kolom: '', ringkas: 'SUM' }]);
  const [tanggal, setTanggal] = useState(Object.keys(lama?.kelompok ?? {})[0] ?? '');
  const [grup, setGrup] = useState<'bulan' | 'kuartal' | 'tahun'>(lama?.kelompok?.[tanggal] ?? 'bulan');
  const t = m.cariTabel(sumber), x = pecahLembar(sumber);
  const l = t?.lembar ?? (x.lembar ? m.cariLembar(x.lembar) : c.l), r = uraiArea(t?.tabel.area ?? x.alamat);
  const bidang: string[] = [];
  if (l && r) for (let k = r.k1; k <= Math.min(r.k2, l.maksK); k++) {
    const n = keTeks(l.nilai(r.b1, k)).trim();
    if (n) bidang.push(n);
  }
  const ubah = (i: number, u: Partial<Pivot['nilai'][number]>): void => setNilai(nilai.map((v, j) => i === j ? { ...v, ...u } : v));
  return <Form c={c} judul="PivotTable" ok={lama ? 'Simpan tata letak' : 'Buat pivot'} aksi={() => {
    const opsi = { di, baris: daftar(baris), kolom: daftar(kolom), nilai, kelompok: tanggal ? { [tanggal]: grup } : {} };
    if (lama) return { t: 'pivotUbah', id: lama.id, ubah: { ...opsi, ...(lama.sumber === sumber ? {} : { sumber }) } };
    return { t: 'pivot', pivot: { ...opsi, sumber, id: idBaru('p', m.lembar.flatMap((q) => q.meta.pivot)), saring: {} } };
  }}>
    {c.l.meta.pivot.length > 0 && <label className="medan">Pivot<select value={lama?.id ?? ''} onChange={(e) => pilih(e.target.value)}>
      <option value="">Buat baru</option>{c.l.meta.pivot.map((p) => <option key={p.id} value={p.id}>{p.id} · {p.di}</option>)}
    </select></label>}
    <Isian label="Sumber, termasuk judul" nilai={sumber} ubah={setSumber} contoh="Data!A1:D20 atau nama tabel" />
    <small>Kolom tersedia · {bidang.join(', ') || 'Periksa rentang sumber'}</small>
    <Isian label="Letakkan di sel" nilai={di} ubah={setDi} />
    <Isian label="Baris" nilai={baris} ubah={setBaris} contoh={bidang[0]} />
    <Isian label="Kolom" nilai={kolom} ubah={setKolom} contoh="Opsional" />
    <small>Pisahkan beberapa bidang dengan koma.</small>
    {nilai.map((v, i) => <fieldset key={i} className="tumpuk"><legend>Nilai {i + 1}</legend>
      <label className="medan">Bidang<select required value={v.kolom} onChange={(e) => ubah(i, { kolom: e.target.value })}><option value="">Pilih kolom</option>{bidang.map((n, k) => <option key={k}>{n}</option>)}</select></label>
      <label className="medan">Ringkas dengan<select value={v.ringkas} onChange={(e) => ubah(i, { ringkas: e.target.value as Ringkas })}>{['SUM','COUNT','COUNTA','AVERAGE','MIN','MAX'].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label className="pilihan"><input type="checkbox" checked={v.tampil === 'persenTotal'} onChange={(e) => ubah(i, { tampil: e.target.checked ? 'persenTotal' : 'nilai' })} />Persen dari total</label>
      {nilai.length > 1 && <Tombol onClick={() => setNilai(nilai.filter((_, j) => j !== i))}>Hapus nilai</Tombol>}
    </fieldset>)}
    <Tombol ikon="plus" onClick={() => setNilai([...nilai, { kolom: '', ringkas: 'SUM' }])}>Tambah nilai</Tombol>
    <label className="medan">Kelompok tanggal<select value={tanggal} onChange={(e) => setTanggal(e.target.value)}><option value="">Tanpa pengelompokan</option>{bidang.map((n, k) => <option key={k}>{n}</option>)}</select></label>
    {tanggal && <label className="medan">Per<select value={grup} onChange={(e) => setGrup(e.target.value as typeof grup)}><option>bulan</option><option>kuartal</option><option>tahun</option></select></label>}
    {lama && <div className="deret"><Tombol onClick={() => { if (c.jalankan({ t: 'segarkan', id: lama.id }).ok) c.bukaDialog(null); }}>Segarkan</Tombol><Tombol rupa="bahaya" onClick={() => { if (c.jalankan({ t: 'pivotHapus', id: lama.id }).ok) c.bukaDialog(null); }}>Hapus pivot</Tombol></div>}
  </Form>;
}
export function DialogSlicer({ c }: P) {
  const pivots = c.sesi.mesin.lembar.flatMap((l) => l.meta.pivot);
  const [id, pilih] = useState(pivots[0]?.id ?? ''), [bidang, setBidang] = useState('');
  const p = pivots.find((q) => q.id === id);
  return <Form c={c} judul="Penyaring pivot" ok="Tambah penyaring" aksi={() => {
    if (!p || !bidang) return 'Pilih pivot dan bidangnya.';
    return { t: 'slicer', slicer: { id: idBaru('s', c.sesi.mesin.lembar.flatMap((l) => l.meta.slicer)), pivot: [id], bidang, judul: bidang, pilih: null, di: c.sesi.pilihan.di } };
  }}>
    {c.l.meta.slicer.map((s) => {
      const q = pivots.find((x) => s.pivot.includes(x.id)), data = q?.tembolok;
      const i = data?.kepala.findIndex((n) => n === s.bidang) ?? -1;
      const opsi = [...new Set(data?.data.filter((r) => r.some((x) => x !== null)).map((r) => labelPivot(dariJSON(r[i] ?? null), q?.kelompok?.[s.bidang])) ?? [])].sort();
      return <fieldset className="tumpuk" key={s.id}><legend>{s.judul} · {s.pivot.join(', ')}</legend>
        <div className="deret" style={{ flexWrap: 'wrap', maxHeight: 180, overflowY: 'auto' }}>{opsi.map((n) => {
          const aktif = !!s.pilih?.includes(n);
          return <Tombol key={n} aria-pressed={aktif} rupa={aktif ? 'utama' : 'polos'} onClick={() => {
            const pilih = aktif ? s.pilih!.filter((v) => v !== n) : [...s.pilih ?? [], n];
            c.jalankan({ t: 'slicerPilih', id: s.id, pilih: pilih.length ? pilih : null });
          }}>{n || '(kosong)'}</Tombol>;
        })}</div>
        <div className="deret"><Tombol onClick={() => c.jalankan({ t: 'slicerPilih', id: s.id, pilih: null })}>Kosongkan saringan</Tombol><Tombol rupa="bahaya" onClick={() => c.jalankan({ t: 'slicerHapus', id: s.id })}>Hapus</Tombol></div>
      </fieldset>;
    })}
    {!p ? <p>Buat PivotTable terlebih dahulu.</p> : <>
      <label className="medan">Pivot<select value={id} onChange={(e) => { pilih(e.target.value); setBidang(''); }}>{pivots.map((x) => <option key={x.id} value={x.id}>{x.id} · {x.sumber}</option>)}</select></label>
      <label className="medan">Bidang<select value={bidang} onChange={(e) => setBidang(e.target.value)}><option value="">Pilih kolom</option>{p.tembolok?.kepala.map((x) => <option key={x}>{x}</option>)}</select></label>
    </>}
  </Form>;
}

export function DialogSorot({ c }: P) {
  const [jenis, setJenis] = useState('>'), [isi, ubah] = useState('0'), [warna, setWarna] = useState('#fff2b8');
  const di = c.sesi.pilihan.area;
  return <Form c={c} judul={'Format bersyarat · ' + di} aksi={() => {
    let aturan: FormatBersyarat['aturan'];
    switch (jenis) {
      case 'duplikat': aturan = { jenis }; break;
      case 'rumus': aturan = { jenis, rumus: isi }; break;
      case 'teksMemuat': aturan = { jenis, teks: isi }; break;
      case 'skala': aturan = { jenis, dari: '#ffffff', ke: warna }; break;
      case 'batang': aturan = { jenis, warna }; break;
      default: if (!isi.trim() || !Number.isFinite(Number(isi))) return 'Isi batas angka dengan benar.';
        aturan = { jenis: 'nilai', op: jenis as '<' | '>' | '=', a: isi };
    }
    return { t: 'formatBersyarat', aturan: { di, aturan, gaya: jenis === 'skala' || jenis === 'batang' ? {} : { latar: warna, warna: '#16232b' } } };
  }}>
    <label className="medan">Aturan<select value={jenis} onChange={(e) => setJenis(e.target.value)}>
      <option value=">">Lebih besar dari</option><option value="<">Lebih kecil dari</option><option value="=">Sama dengan</option>
      <option value="duplikat">Nilai duplikat</option><option value="teksMemuat">Teks memuat</option><option value="rumus">Rumus</option>
      <option value="skala">Skala warna</option><option value="batang">Batang data</option>
    </select></label>
    {!['duplikat','skala','batang'].includes(jenis) && <Isian label={jenis === 'rumus' ? 'Rumus kanonik' : 'Nilai'} nilai={isi} ubah={ubah} />}
    <label className="medan">Warna<input type="color" value={warna} onChange={(e) => setWarna(e.target.value)} /></label>
    <Tombol onClick={() => { c.jalankan({ t: 'hapusFormatBersyarat', di }); c.bukaDialog(null); }}>Hapus aturan di pilihan</Tombol>
  </Form>;
}
export function DialogNama({ c }: P) {
  const [nama, setNama] = useState('');
  const [rumus, setRumus] = useState('=' + kutipLembar(c.l.nama) + '!' + c.sesi.pilihan.area);
  return <Form c={c} judul="Beri nama rentang" aksi={() => ({ t: 'namai', nama, rumus })}>
    <Isian label="Nama" nilai={nama} ubah={setNama} contoh="HargaProduk" />
    <Isian label="Rujukan" nilai={rumus} ubah={setRumus} />
    {[...c.sesi.mesin.nama].map(([n, r]) => <small key={n}>{n} · {r}</small>)}
  </Form>;
}
export function DialogGrafik({ c }: P) {
  const [judul, ubah] = useState(''), [jenis, pilih] = useState<Grafik['jenis']>('kolom'), [id, setId] = useState('');
  const [area, setArea] = useState(namaArea(c.areaData())), [label, setLabel] = useState(true);
  const [sumbuX, setX] = useState(''), [sumbuY, setY] = useState('');
  return <Form c={c} judul="Grafik dan PivotChart" ok="Buat grafik" aksi={() => {
    const p = c.l.meta.pivot.find((x) => x.id === id);
    const a = uraiArea(p?.area ?? area);
    if (!a || a.k2 <= a.k1 || a.b2 <= a.b1 || a.k2 - a.k1 > 32 || a.b2 - a.b1 > 10000) return 'Pilih 2–33 kolom dan hingga 10.000 baris data dengan judul.';
    const rentang = (k: number): string => alamat(a.b1 + 1, k) + ':' + alamat(a.b2 - (p ? 1 : 0), k);
    const seri = [];
    for (let k = a.k1 + Math.max(1, p?.baris.length ?? 1); k <= a.k2 - (p?.kolom.length ? p.nilai.length : 0); k++) {
      seri.push({ nama: keTeks(c.l.nilai(a.b1, k)) || 'Seri ' + (seri.length + 1), nilai: rentang(k) });
    }
    if (!seri.length || (p && a.b2 <= a.b1 + 1)) return 'Pivot belum memiliki data untuk digambar.';
    return { t: 'grafik', grafik: { id: idBaru('g', c.l.meta.grafik), jenis, judul: judul || seri[0]!.nama, kategori: rentang(a.k1), seri,
      sumbuX, sumbuY, mulaiNol: true, labelData: label, di: c.sesi.pilihan.di, ...(id ? { pivot: id } : {}) } };
  }}>
    {c.l.meta.grafik.map((g) => <section key={g.id}><GambarGrafik g={g} c={c} /><Tombol rupa="bahaya" onClick={() => c.jalankan({ t: 'grafikHapus', id: g.id })}>Hapus grafik</Tombol></section>)}
    <Isian label="Judul grafik" nilai={judul} ubah={ubah} />
    <label className="medan">Jenis<select value={jenis} onChange={(e) => pilih(e.target.value as Grafik['jenis'])}><option>kolom</option><option>garis</option><option>batang</option><option>lingkaran</option></select></label>
    <label className="medan">Sumber<select value={id} onChange={(e) => setId(e.target.value)}><option value="">Sel di lembar ini</option>{c.l.meta.pivot.map((x) => <option key={x.id} value={x.id}>Pivot {x.id} · {x.di}</option>)}</select></label>
    {!id && <><Isian label="Rentang data" nilai={area} ubah={setArea} /><small>Baris pertama berisi judul. Kolom pertama berisi kategori. Grafik lingkaran memakai seri pertama.</small></>}
    <Isian label="Label kategori" nilai={sumbuX} ubah={setX} />
    <Isian label="Label nilai" nilai={sumbuY} ubah={setY} />
    <label className="pilihan"><input type="checkbox" checked={label} onChange={(e) => setLabel(e.target.checked)} />Tampilkan nilai</label>
  </Form>;
}
