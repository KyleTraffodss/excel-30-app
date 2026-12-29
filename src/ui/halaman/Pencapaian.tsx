import { Ikon, Judul, TombolTaut } from '../komponen/dasar';
import { capaian } from '../analitik';
import { usePercobaan } from '../simpan';
import '../gaya/halaman.css';

export default function Pencapaian() {
  const daftar = capaian(usePercobaan()), dapat = daftar.filter((c) => c.capai).length;
  return <div className="halaman">
    <Judul keterangan={`${dapat} dari ${daftar.length} capaian terbuka. Capaian dihitung dari kemajuan nyata, bukan dari kunjungan halaman.`}>Pencapaian</Judul>
    <ul className="grid-capaian">{daftar.map((c) => <li key={c.id} className={c.capai ? 'capai' : ''}>
      <Ikon nama={c.capai ? 'centang' : 'sasaran'} />
      <div><strong>{c.judul}</strong><p>{c.syarat}</p></div>
      <small>{c.capai ? 'Terbuka' : 'Belum'}</small>
    </li>)}</ul>
    <div className="deret"><TombolTaut ke="/analitik">Lihat analitik</TombolTaut><TombolTaut ke="/peta" rupa="utama">Lanjut belajar</TombolTaut></div>
  </div>;
}
