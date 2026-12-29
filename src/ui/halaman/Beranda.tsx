import { useEffect, useState } from 'react';
import type { Hari } from '@/kontrak/konten';
import { hariTersedia, muatHari, PETA } from '@/konten/indeks';
import { BilahMaju, Ikon, TombolTaut } from '../komponen/dasar';
import { buktiLulus, hariDari, idPelajaran, perluDiulang, rangkum, statusPelajaran } from '../kemajuan';
import { NAMA_TAHAP, TAHAP, type Tahap } from '../kelas/tahap';
import { taut } from '../rute';
import { usePercobaan, useProfil } from '../simpan';
import '../gaya/halaman.css';

export default function Beranda() {
  const profil = useProfil(), coba = usePercobaan(), p = profil.posisi; if (!p) return <Tamu />;
  if (p.pelajaran.endsWith('-proyek') || (p.pelajaran.endsWith('-bukti') && p.tahap === 'selesai' && PETA[p.hari-1]?.mode === 'proyek')) {
    return <div className="halaman">
      <section className="lanjut"><p>Hari {p.hari} · Proyek</p><h1>{PETA[p.hari-1]?.kasus}</h1>
      <div className="deret">
        {p.pelajaran.endsWith('-proyek') && <TombolTaut rupa="utama" ke={`/kelas/${p.pelajaran}/${p.tahap}`}>Lanjutkan tahap terakhir</TombolTaut>}
        <TombolTaut ke={`/proyek/${p.hari}`}>Lihat proyek dan nilai</TombolTaut>
        <TombolTaut ke="/peta">Lihat peta</TombolTaut>
      </div></section>
    </div>;
  }
  const t = berikut(p.hari, p.pelajaran, p.tahap);
  return <Kembali {...t} nama={profil.nama} coba={coba} />;
}
/** Pelajaran yang sudah tuntas mengantar ke pelajaran sesudahnya, bukan ke halaman selesai lagi. */
function berikut(hari: number, pelajaran: string, tahap: string): { hari: number; pelajaran: string; tahap: Tahap } {
  if (tahap !== 'selesai') return { hari, pelajaran, tahap: tahap as Tahap };
  if (!pelajaran.endsWith('bukti')) { const u = Number(pelajaran.at(-1)); return u < 5 ? { hari, pelajaran: idPelajaran(hari, u + 1), tahap: 'jelas' } : { hari, pelajaran: idPelajaran(hari, 1).replace('p1', 'bukti'), tahap: 'a' }; }
  return hariTersedia().includes(hari + 1) ? { hari: hari + 1, pelajaran: idPelajaran(hari + 1, 1), tahap: 'jelas' } : { hari, pelajaran, tahap: 'selesai' };
}
function Tamu() {
  return (
    <div className="tamu">
      <div className="tumpuk"><h1>Belajar Excel dari nol, langsung di lembar kerja</h1><p className="redup">Mulai dengan mengisi satu harga. Belum pernah membuka Excel juga tidak apa-apa.</p><div><TombolTaut ke="/kelas/h01-p1" rupa="utama" besar>Mulai dari nol</TombolTaut></div><p className="kecil redup">Tanpa akun. Pekerjaanmu tersimpan di browser ini.</p></div>
      <a className="lembar-mini" href="#/kelas/h01-p1" aria-hidden="true" tabIndex={-1}><i /><i>A</i><i className="k">B</i><i>1</i><b>Barang</b><b>Harga</b><i className="k">2</i><span>Roti</span><span className="kursor">8000</span><i>3</i><span>Teh</span><span /><i>4</i><span>Kopi</span><span /></a>
    </div>
  );
}
function Kembali({ hari, pelajaran, tahap, nama, coba }: { hari: number; pelajaran: string; tahap: Tahap; nama: string; coba: ReturnType<typeof usePercobaan> }) {
  const [isi, setIsi] = useState<Hari | null>(null), k = rangkum(coba), info = PETA.find((h) => h.hari === hari);
  useEffect(() => { let hidup = true; if (hariTersedia().includes(hari)) void muatHari(hari).then((h) => { if (hidup) setIsi(h); }, () => undefined); return () => { hidup = false; }; }, [hari]);
  const pel = isi?.pelajaran.find((x) => x.id === pelajaran), i = TAHAP.indexOf(tahap), sisa = pel ? Math.max(1, Math.round((pel.menit * (TAHAP.length - Math.max(0, i))) / TAHAP.length)) : 5;
  const ulang = perluDiulang(coba), semua = PETA.flatMap((h) => h.topik.map((_, j) => idPelajaran(h.hari, j + 1))), selesai = semua.filter((x) => statusPelajaran(x, k) === 'selesai').length, judul = pel?.judul ?? (pelajaran.endsWith('bukti') ? 'Bukti mandiri' : info?.topik[Number(pelajaran.at(-1)) - 1] ?? '');
  return (
    <div className="halaman beranda">
      <section className="lanjut" aria-labelledby="lanjut"><p className="redup">{nama ? `${nama}, lanjut` : 'Lanjut'} dari hari {hari}, {info?.kasus}</p><h1 id="lanjut">{judul}</h1><p>{tahap === 'selesai' ? hari === 30 ? 'Buka rangkuman untuk menuju ujian akhir.' : 'Hari ini tuntas.' : pelajaran.endsWith('bukti') ? 'Satu tugas tanpa contoh' : `${NAMA_TAHAP[tahap] ?? 'Mulai'}, sekitar ${sisa} menit lagi`}</p><div><TombolTaut ke={`/kelas/${pelajaran}/${tahap}`} rupa="utama" besar>{tahap === 'selesai' ? 'Lihat rangkuman' : 'Lanjutkan'}</TombolTaut></div></section>
      {ulang.length > 0 && <section className="tumpuk rapat"><h2>Perlu diulang</h2><ul className="daftar-taut">{ulang.map((x) => <li key={x.tugas}><a href={taut('kelas', x.tugas.replace(/-[abc]$/, ''), ...(/-[abc]$/.test(x.tugas) ? [x.tugas.at(-1)!] : []))}><span>{PETA.find((h) => h.hari === hariDari(x.tugas))?.topik[Number(/-p(\d)/.exec(x.tugas)?.[1]) - 1] ?? 'Bukti mandiri'}</span><small>{x.lulus ? 'Tadi dengan petunjuk' : 'Belum berhasil'}</small><Ikon nama="kanan" /></a></li>)}</ul></section>}
      {info && <section className="tumpuk rapat"><h2>Hari {hari}</h2><ul className="daftar-taut">{info.topik.map((t, j) => { const id = idPelajaran(hari, j + 1), s = statusPelajaran(id, k); return <li key={t}><a href={taut('kelas', id)}><span>{isi?.pelajaran[j]?.judul ?? t}</span><small>{s === 'selesai' ? 'Selesai' : s === 'berjalan' ? 'Sedang dikerjakan' : isi ? `${isi.pelajaran[j]!.menit} menit` : ''}</small><Ikon nama={s === 'selesai' ? 'centang' : 'kanan'} /></a></li>; })}<li><a href={taut('kelas', `h${String(hari).padStart(2, '0')}-bukti`)}><span>Bukti mandiri</span><small>{buktiLulus(hari, k) ? 'Selesai' : 'Tanpa contoh'}</small><Ikon nama={buktiLulus(hari, k) ? 'centang' : 'kanan'} /></a></li></ul></section>}
      <section className="tumpuk rapat"><div className="antara"><h2>Perjalananmu</h2><a href="#/peta">Lihat peta</a></div><BilahMaju nilai={selesai} maks={150} label="Pelajaran selesai" /><p className="kecil redup">{selesai} dari 150 pelajaran selesai</p></section>
    </div>
  );
}
