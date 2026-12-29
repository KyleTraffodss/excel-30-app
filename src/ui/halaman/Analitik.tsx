import { PETA } from '@/konten/indeks';
import { BilahMaju, Ikon, Judul, TombolTaut } from '../komponen/dasar';
import { kemampuan, statistik } from '../analitik';
import { buktiLulus, idPelajaran, rangkum, statusPelajaran } from '../kemajuan';
import { usePercobaan } from '../simpan';
import '../gaya/halaman.css';

export default function Analitik() {
  const coba = usePercobaan(), s = statistik(coba), k = rangkum(coba), kem = kemampuan(coba);
  const hari = PETA.map((h) => {
    const selesai = h.topik.every((_, i) => statusPelajaran(idPelajaran(h.hari, i + 1), k) === 'selesai') && buktiLulus(h.hari, k);
    const n = h.topik.filter((_, i) => statusPelajaran(idPelajaran(h.hari, i + 1), k) === 'selesai').length + (buktiLulus(h.hari, k) ? 1 : 0);
    return { hari: h.hari, selesai, n, kasus: h.kasus };
  });
  return <div className="halaman">
    <Judul keterangan="Dihitung dari catatan latihan di perangkat ini, bukan dari halaman yang dibuka.">Analitik belajar</Judul>
    <section className="kartu-angka">
      <div><strong>{s.lulus}</strong><span>latihan lulus</span></div>
      <div><strong>{s.hariSelesai}/30</strong><span>hari tuntas</span></div>
      <div><strong>{s.pelajaranSelesai}/150</strong><span>pelajaran selesai</span></div>
      <div><strong>{s.menit}</strong><span>menit aktif</span></div>
      <div><strong>{s.tantanganLulus}/100</strong><span>tantangan lulus</span></div>
      <div><strong>{s.ulasanJatuhTempo}</strong><span>ulasan jatuh tempo</span></div>
    </section>
    <section className="tumpuk rapat">
      <h2>Kemajuan 30 hari</h2>
      <BilahMaju nilai={s.hariSelesai} maks={30} label="Hari tuntas" />
      <ol className="peta-hari">{hari.map((h) => <li key={h.hari}>
        <a href={h.n || h.selesai ? `#/kelas/${idPelajaran(h.hari, 1)}` : '#/peta'} aria-label={`Hari ${h.hari}: ${h.n} dari 6 selesai`}>
          <span className={h.selesai ? 'penuh' : h.n ? 'sebagian' : ''}>{h.hari}</span>
        </a>
      </li>)}</ol>
      <p className="kecil redup">Kotak hijau penuh berarti seluruh pelajaran dan bukti mandiri hari itu selesai.</p>
    </section>
    <section className="tumpuk rapat">
      <h2>Keterampilan yang dilatih</h2>
      {kem.length ? <ul className="daftar-taut">{kem.map((x) => <li key={x.id}>
        <span>{x.nama}<br /><small>{x.lulus} tugas berbeda lulus dari {x.dicoba} percobaan · {x.persen}% berhasil</small></span>
        <Ikon nama={x.persen >= 70 ? 'centang' : 'kanan'} />
      </li>)}</ul> : <p>Belum ada latihan. Mulailah dari hari 1.</p>}
      <div className="deret"><TombolTaut ke="/peta">Buka peta 30 hari</TombolTaut><TombolTaut ke="/kesalahan">Lihat buku kesalahan</TombolTaut></div>
    </section>
  </div>;
}
