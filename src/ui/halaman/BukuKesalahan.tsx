import { PETA } from '@/konten/indeks';
import { Ikon, Judul, TombolTaut, BilahMaju } from '../komponen/dasar';
import { NAMA_KELIRU, ringkasKesalahan, statistik } from '../analitik';
import { arahan } from '../kelas/ulasan';
import { hariDari, perluDiulang } from '../kemajuan';
import { taut } from '../rute';
import { usePercobaan } from '../simpan';
import '../gaya/halaman.css';

export default function BukuKesalahan() {
  const coba = usePercobaan(), keliru = ringkasKesalahan(coba), ulang = perluDiulang(coba, 10), s = statistik(coba);
  return <div className="halaman">
    <Judul keterangan="Kesalahan yang tercatat saat memeriksa tugas. Catatan ini disimpan di perangkatmu.">Buku kesalahan</Judul>
    <section className="tumpuk rapat">
      <h2>Tingkat keberhasilan</h2>
      <BilahMaju nilai={s.lulus} maks={Math.max(1, s.total)} label="Latihan lulus" />
      <p className="kecil redup">{s.lulus} lulus dari {s.total} percobaan.</p>
    </section>
    <section className="tumpuk rapat">
      <h2>Jenis kesalahan tersering</h2>
      {keliru.length ? <ul className="daftar-taut">{keliru.map((x) => <li key={x.kode}>
        <span>{x.nama}<br /><small>{arahan(x.kode)}</small></span>
        <small>{x.jumlah}×</small>
      </li>)}</ul> : <p>Belum ada kesalahan tercatat. Terus kerjakan latihan.</p>}
    </section>
    <section className="tumpuk rapat">
      <h2>Perlu dicoba lagi</h2>
      {ulang.length ? <ul className="daftar-taut">{ulang.map((p) => <li key={p.id}>
        <a href={taut('kelas', p.tugas.replace(/-[abc]$/, ''), ...(/-[abc]$/.test(p.tugas) ? [p.tugas.at(-1)!] : []))}>
          <span>Hari {hariDari(p.tugas)} · {/-p(\d)/.test(p.tugas) ? PETA[hariDari(p.tugas) - 1]?.topik[Number(/-p(\d)/.exec(p.tugas)![1]) - 1] ?? 'Pelajaran' : 'Bukti mandiri'}<br /><small>{p.lulus ? `Lulus dengan ${p.hint} petunjuk` : 'Belum berhasil'}{p.keliru.length ? ` · ${p.keliru.map((x) => NAMA_KELIRU[x] ?? x).join(', ')}` : ''}</small></span>
          <Ikon nama="kanan" />
        </a>
      </li>)}</ul> : <p>Semua tugas terakhir berjalan lancar.</p>}
      <div className="deret"><TombolTaut ke="/ulasan">Buka jadwal ulasan</TombolTaut><TombolTaut ke="/analitik">Ke analitik</TombolTaut></div>
    </section>
  </div>;
}
