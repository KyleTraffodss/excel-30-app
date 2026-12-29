import { useState, useEffect } from 'react';
import { simulasi, tantangan } from '@/konten/latihan';
import { KOMPETENSI } from '@/konten/kompetensi';
import { rangkum } from '../kemajuan';
import { LembarTugas } from '../kelas/LembarTugas';
import { SEMUA_ALAT } from '../grid/perintah';
import { Ikon, Judul, Tombol, TombolTaut, BilahMaju, Pesan } from '../komponen/dasar';
import { StatusSimpan } from '../komponen/StatusSimpan';
import { pergi, taut, useRute } from '../rute';
import { usePercobaan } from '../simpan';
import '../gaya/halaman.css';
import '../gaya/kelas.css';

const pilihan = KOMPETENSI.filter(k => tantangan.some(t => t.kompetensi === k.id));
const kerja = (id: string) => '/latihan/kerja/' + id;

export default function Latihan() {
  const { param: [mode, id] } = useRute();
  const { lulus } = rangkum(usePercobaan());
  const [bidang, pilih] = useState('');
  const [sisa, setSisa] = useState(false);
  const [cari, setCari] = useState('');
  if (mode === 'kerja') return <Kerja key={id} id={id ?? ''} />;
  const paket = mode === 'simulasi';
  const daftar = tantangan.filter(t => (!bidang || t.kompetensi === bidang) && (!sisa || !lulus.has(t.id)) && t.judul.toLowerCase().includes(cari.trim().toLowerCase()));
  const selesai = paket ? simulasi.filter(s => s.tahap.every(t => lulus.has(t.id))).length : tantangan.filter(t => lulus.has(t.id)).length;
  const jumlah = paket ? simulasi.length : tantangan.length;
  const acak = () => {
    const pool = paket ? simulasi.map(s => s.tahap.find(t => !lulus.has(t.id)) ?? s.tahap[0]) : daftar;
    const soal = pool[Math.floor(Math.random() * pool.length)];
    if (soal) pergi(kerja(soal.id));
  };
  return <div className="halaman">
    <Judul keterangan="Pilih satu soal singkat atau selesaikan beberapa langkah dalam satu kasus.">Pusat latihan</Judul>
    <nav aria-label="Jenis latihan" className="deret">
      <TombolTaut ke="/latihan" rupa={paket ? 'biasa' : 'utama'} aria-current={!paket && 'page'}>{tantangan.length} tantangan</TombolTaut>
      <TombolTaut ke="/latihan/simulasi" rupa={paket ? 'utama' : 'biasa'} aria-current={paket && 'page'}>{simulasi.length} simulasi</TombolTaut>
      <TombolTaut ke="/ulasan">Ulasan</TombolTaut>
    </nav>
    <section className="tumpuk rapat">
      <div className="antara"><h2>{selesai} dari {jumlah} selesai</h2><Tombol disabled={!paket && !daftar.length} onClick={acak}>Pilih acak</Tombol></div>
      <BilahMaju nilai={selesai} maks={jumlah} label="Latihan selesai" />
    </section>
    {paket ? <div className="tumpuk">{simulasi.map((s, i) =>
      <section className="tumpuk rapat" key={s.id}><h2>{i + 1}. {s.judul}</h2>
        <ol className="daftar-taut">{s.tahap.map((t,j) => <li key={t.id}>
          <a href={'#' + kerja(t.id)}><span>{j+1}. {t.judul.split(' • ').at(-1)}</span>
          <small>{lulus.has(t.id) ? 'Selesai' : 'Kerjakan'}</small><Ikon nama={lulus.has(t.id) ? 'centang' : 'kanan'} /></a>
        </li>)}</ol>
      </section>)}</div> : <>
      <div className="tumpuk rapat">
        <label className="medan">Cari tantangan<input type="search" value={cari} onChange={e => setCari(e.target.value)} placeholder="Misalnya harga atau kedai" /></label>
        <label className="medan">Keterampilan<select value={bidang} onChange={e => pilih(e.target.value)}>
          <option value="">Semua keterampilan</option>{pilihan.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select></label>
        <label className="pilihan"><input type="checkbox" checked={sisa} onChange={e => setSisa(e.target.checked)} />Hanya yang belum selesai</label>
      </div>
      <div><p className="redup kecil" role="status">{daftar.length ? daftar.length + ' tantangan' : 'Tidak ada yang cocok. Ubah pencarian atau pilihan keterampilan.'}</p>
        <ol className="daftar-taut">{daftar.map(t => <li key={t.id}>
          <a href={taut('latihan','kerja',t.id)}><span>{Number(t.id.slice(2))}. {t.judul}</span>
            <small>{lulus.has(t.id) ? 'Selesai' : 'Kerjakan'}</small><Ikon nama={lulus.has(t.id) ? 'centang' : 'kanan'} />
          </a>
        </li>)}</ol>
      </div>
    </>}
  </div>;
}

function Kerja({ id }: { id: string }) {
  const paket = simulasi.find(s => s.tahap.some(t => t.id === id));
  const daftar = paket?.tahap ?? tantangan, urut = daftar.findIndex(t => t.id === id);
  const tugas = daftar[urut], lanjut = paket?.tahap[urut+1];
  const kembali = paket ? '/latihan/simulasi' : '/latihan';
  useEffect(() => { document.title = (tugas?.judul ?? 'Latihan') + ' · Excel 30 Hari'; }, [tugas]);
  if (!tugas) return <div className="halaman"><Pesan jenis="peringatan">Soal tidak ditemukan. <a href="#/latihan">Ke pusat latihan</a></Pesan></div>;
  return <div className="kelas">
    <header className="kepala-kelas"><TombolTaut ikon="kiri" rupa="polos" ke={kembali}>{paket ? 'Simulasi' : 'Latihan'}</TombolTaut>
      <p className="judul-kelas">{urut+1}/{daftar.length} · {paket?.judul ?? tugas.judul}</p><StatusSimpan />
    </header>
    <LembarTugas tugas={tugas} konteks={paket ? 'simulasi' : 'latihan'} alat={SEMUA_ALAT}
      teksLanjut={lanjut ? 'Lanjut' : 'Kembali ke daftar'} onLanjut={() => pergi(lanjut ? kerja(lanjut.id) : kembali)} />
  </div>;
}
