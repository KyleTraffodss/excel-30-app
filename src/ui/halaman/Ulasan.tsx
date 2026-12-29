import { useEffect, useState } from 'react';
import type { Tugas } from '@/kontrak/konten';
import { muatHari, PETA } from '@/konten/indeks';
import { Ikon, Judul, Memuat, Pesan, TombolTaut } from '../komponen/dasar';
import { StatusSimpan } from '../komponen/StatusSimpan';
import { hariDari } from '../kemajuan';
import { jadwal } from '../kelas/ulasan';
import { LembarTugas } from '../kelas/LembarTugas';
import { alatHari } from '../grid/perintah';
import { pergi, taut, useRute } from '../rute';
import { hariLokal, usePercobaan } from '../simpan';
import '../gaya/halaman.css';
import '../gaya/kelas.css';

export default function Ulasan() {
  const { param: [mode, id] } = useRute();
  const kartu = jadwal(usePercobaan()), hari = hariLokal();
  if (mode === 'kerja') return <Ulang key={id} id={id ?? ''} />;
  const kini = kartu.filter(x => x.jatuhTempo <= hari);
  const nanti = kartu.filter(x => x.jatuhTempo > hari);
  const daftar = (a: typeof kartu) => <ul className="daftar-taut">{a.map(x => {
    const h = hariDari(x.tugas), urut = Number(/-p(\d)/.exec(x.tugas)?.[1]);
    return <li key={x.tugas}><a href={taut('ulasan','kerja',x.tugas)}>
      <span>Hari {h} · {PETA[h-1]?.topik[urut-1] ?? 'Bukti mandiri'} {urut ? x.tugas.at(-1)?.toUpperCase() : ''}<br /><small>{x.alasan}</small></span>
      <small>{x.jatuhTempo <= hari ? x.menit + ' menit' : x.jatuhTempo}</small><Ikon nama="kanan" />
    </a></li>;
  })}</ul>;
  return <div className="halaman">
    <Judul keterangan="Ulangi soal dengan lembar terpisah. Jawaban kelasmu tetap tersimpan.">Jadwal ulasan</Judul>
    <section className="tumpuk rapat">
      <h2>Hari ini · {kini.length} latihan</h2>
      {kini.length ? daftar(kini) : <p>{nanti.length ? 'Sudah beres untuk hari ini.' : 'Selesaikan tugas kelas untuk menjadwalkan ulasan pertamamu.'}</p>}
      <div><TombolTaut ke="/peta">Ke peta pelajaran</TombolTaut></div>
    </section>
    {!!nanti.length && <section className="tumpuk rapat"><h2>Berikutnya</h2>{daftar(nanti)}</section>}
    <details><summary>Cara menentukan jadwal</summary><p>Setelah berhasil, ulangi besok. Jika berhasil tanpa banyak bantuan saat jatuh tempo, jarak berikutnya menjadi 3, 7, 14 lalu 30 hari. Tugas kelas yang perlu banyak bantuan langsung muncul di sini.</p></details>
  </div>;
}

function Ulang({ id }: { id: string }) {
  const [tugas, setTugas] = useState<Tugas | null>();
  const hari = hariDari(id);
  useEffect(() => {
    let aktif = true;
    document.title = 'Ulasan · Excel 30 Hari';
    muatHari(hari).then(h => {
      const t = [h.bukti, ...h.pelajaran.flatMap(p => p.tugas)].find(x => x.id === id);
      if (aktif) setTugas(t ?? null);
    }, () => { if (aktif) setTugas(null); });
    return () => { aktif = false; };
  }, [id,hari]);
  if (tugas === undefined) return <Memuat />;
  if (!tugas) return <div className="halaman"><Pesan jenis="peringatan">Ulasan tidak tersedia. <a href="#/ulasan">Kembali</a></Pesan></div>;
  return <div className="kelas">
    <header className="kepala-kelas"><TombolTaut ikon="kiri" rupa="polos" ke="/ulasan">Ulasan</TombolTaut>
      <p className="judul-kelas">Hari {hari} · {tugas.judul}</p><StatusSimpan />
    </header>
    <LembarTugas tugas={tugas} konteks="ulasan" alat={alatHari(hari)} teksLanjut="Lihat jadwal" onLanjut={() => pergi('/ulasan')} />
  </div>;
}
