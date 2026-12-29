import { useEffect, useState } from 'react';
import { PETA, hariTersedia, muatHari } from '@/konten/indeks';
import type { Hari } from '@/kontrak/konten';
import { Ikon, Judul, Memuat, Pesan, TombolTaut, BilahMaju } from '../komponen/dasar';
import { Teks } from '../komponen/Teks';
import { idPelajaran, rangkum } from '../kemajuan';
import { taut, useRute } from '../rute';
import { usePercobaan } from '../simpan';
import '../gaya/halaman.css';

export default function Proyek() {
  const hari = Number(useRute().param[0]);
  const daftar = PETA.filter(h => h.mode === 'proyek' && hariTersedia().includes(h.hari));
  if (daftar.some(h => h.hari === hari)) return <Ringkasan key={hari} hari={hari} />;
  return <div className="halaman">
    <Judul keterangan="Setiap pekan, gabungkan keterampilanmu dalam satu kasus kerja.">Proyek</Judul>
    <ul className="daftar-taut">{daftar.map(h => <li key={h.hari}>
      <a href={taut('proyek', String(h.hari))}><span>Hari {h.hari} · {h.kasus}</span><Ikon nama="kanan" /></a>
    </li>)}</ul>
  </div>;
}

function Ringkasan({ hari }: { hari: number }) {
  const [isi, setIsi] = useState<Hari | null>(null);
  const [gagal, setGagal] = useState(false);
  const { lulus } = rangkum(usePercobaan());
  useEffect(() => {
    let aktif = true;
    muatHari(hari).then(h => { if (aktif) setIsi(h); }, () => { if (aktif) setGagal(true); });
    return () => { aktif = false; };
  }, [hari]);
  if (gagal || (isi && !isi.proyek)) return <Pesan jenis="bahaya">Proyek gagal dimuat. <a href="#/proyek">Kembali ke daftar</a></Pesan>;
  if (!isi?.proyek) return <Memuat />;
  const p = isi.proyek, id = isi.bukti.id.replace(/-bukti$/, '-proyek');
  const berikut = p.tahap.find(t => !lulus.has(t.id));
  const nilai = p.tahap.reduce((n, t, i) => n + (lulus.has(t.id) && !p.rubrik[i]?.manual ? p.rubrik[i]?.poin ?? 0 : 0), 0);
  const maks = p.rubrik.reduce((n, r) => n + r.poin, 0);
  return <div className="halaman">
    <div><a href="#/proyek">Semua proyek</a></div>
    <Judul keterangan={<Teks sebaris>{p.brief}</Teks>}>Hari {hari} · {p.judul}</Judul>
    <section className="tumpuk rapat">
      <h2>{nilai} dari {maks} poin</h2>
      <BilahMaju nilai={nilai} maks={maks} label="Poin proyek" />
      <ol className="daftar-taut">{p.tahap.map((t, i) => <li key={t.id}>
        <a href={taut('kelas', id, t.id)}>
          <span>{i + 1}. {t.judul}</span><small>{p.rubrik[i]?.manual ? 'Ditinjau' : lulus.has(t.id) ? 'Selesai' : p.rubrik[i]?.poin + ' poin'}</small>
          <Ikon nama={lulus.has(t.id) ? 'centang' : 'kanan'} />
        </a>
      </li>)}</ol>
    </section>
    <section className="tumpuk rapat"><h2>Yang perlu diserahkan</h2>
      {p.serahan.map((x,i) => <Teks key={i}>{x}</Teks>)}
      <details><summary>Kriteria penilaian</summary>{p.rubrik.map(r => <div key={r.bidang}>
        <strong>{r.bidang} · {r.poin} poin</strong><Teks>{r.bukti}</Teks>{r.manual && <small>Perlu tinjauan manusia.</small>}
      </div>)}</details>
    </section>
    <div className="deret">
      {berikut && <TombolTaut rupa="utama" ke={`/kelas/${id}/${berikut.id}`}>{berikut === p.tahap[0] ? 'Mulai proyek' : 'Lanjutkan proyek'}</TombolTaut>}
      {hariTersedia().includes(hari+1) && <TombolTaut rupa={berikut ? 'biasa' : 'utama'} ke={`/kelas/${idPelajaran(hari+1,1)}`}>Mulai hari {hari+1}</TombolTaut>}
    </div>
  </div>;
}
