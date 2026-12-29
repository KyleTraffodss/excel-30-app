import { useEffect, useMemo, useState } from 'react';
import type { Hari, Pelajaran, Proyek, Tugas } from '@/kontrak/konten';
import type { Pengaturan } from '@/kontrak/progres';
import { Sesi } from '@/inti/sesi';
import { hariTersedia, muatHari } from '@/konten/indeks';
import { Ikon, Memuat, Pesan, Tombol, TombolTaut } from '../komponen/dasar';
import { StatusSimpan } from '../komponen/StatusSimpan';
import { Teks } from '../komponen/Teks';
import { KendaliGrid, RuangKerja } from '../grid/RuangKerja';
import { alatHari } from '../grid/perintah';
import { hariDari, idPelajaran, rangkum } from '../kemajuan';
import { pergi, taut, tersedia, useRute } from '../rute';
import { hariLokal, simpanan, usePercobaan, useProfil, useRegional } from '../simpan';
import { Bingkai } from '../kelas/Bingkai';
import { Demo } from '../kelas/Demo';
import { Kuis } from '../kelas/Kuis';
import { LembarTugas } from '../kelas/LembarTugas';
import { NAMA_TAHAP, TAHAP, tahapSah, type Tahap } from '../kelas/tahap';
import '../gaya/kelas.css';

export default function Kelas() {
  const { param } = useRute(), id = param[0] ?? 'h01-p1', hari = hariDari(id), [isi, setIsi] = useState<Hari | null>(null), [galat, setGalat] = useState<string | null>(null);
  useEffect(() => { let hidup = true; if (!hariTersedia().includes(hari)) { setGalat('Materi hari ini masih disusun.'); return; } muatHari(hari).then((h) => { if (hidup) setIsi(h); }, () => { if (hidup) setGalat('Materi gagal dimuat. Periksa sambungan, lalu muat ulang.'); }); return () => { hidup = false; }; }, [hari]);
  const pel = isi?.pelajaran.find((p) => p.id === id), bukti = isi && id === isi.bukti.id;
  if (isi?.proyek && id === isi.bukti.id.replace(/-bukti$/, '-proyek')) {
    const tugas = isi.proyek.tahap.find(t => t.id === param[1]) ?? isi.proyek.tahap[0];
    if (tugas) return <TahapProyek key={tugas.id} hari={hari} id={id} proyek={isi.proyek} tugas={tugas} />;
  }
  if (galat || (isi && !pel && !bukti)) return <div className="halaman"><Pesan jenis="peringatan"><p>{galat ?? 'Pelajaran ini tidak ditemukan.'}</p><div><TombolTaut ke="/peta">Buka peta</TombolTaut></div></Pesan></div>;
  if (!isi) return <Memuat />;
  return pel ? <SatuPelajaran key={id} hari={isi} pel={pel} tahap={tahapSah(param[1]) ? param[1] : null} /> : <Bukti key={id} hari={isi} tahap={param[1] === 'selesai' ? 'selesai' : 'a'} />;
}
function TahapProyek({ hari, id, proyek, tugas }: { hari: number; id: string; proyek: Proyek; tugas: Tugas }) {
  useCatatPosisi(hari, id, tugas.id);
  const urut = proyek.tahap.indexOf(tugas), berikut = proyek.tahap[urut + 1];
  const kembali = `/proyek/${hari}`;
  useEffect(() => { document.title = `${tugas.judul} · ${proyek.judul}`; }, [proyek, tugas]);
  return <div className="kelas">
    <header className="kepala-kelas">
      <TombolTaut ke={kembali} ikon="kiri" rupa="polos">Proyek</TombolTaut>
      <p className="judul-kelas">{urut + 1}/{proyek.tahap.length} · {tugas.judul}</p>
      <StatusSimpan />
    </header>
    <LembarTugas tugas={tugas} konteks="proyek" alat={alatHari(hari)}
      penjelasan={<><Teks>{proyek.brief}</Teks><Teks>{proyek.rubrik[urut]?.bukti ?? tugas.perintah}</Teks></>}
      teksLanjut={berikut ? 'Lanjut' : 'Lihat hasil'}
      onLanjut={() => pergi(berikut ? `/kelas/${id}/${berikut.id}` : kembali)} />
  </div>;
}
function useCatatPosisi(hari: number, pelajaran: string, tahap: string): void {
  useEffect(() => { const p = simpanan.profil().posisi; if (p?.pelajaran === pelajaran && p.tahap === tahap) return; void simpanan.ubahProfil((x) => ({ ...x, mulaiBelajar: x.mulaiBelajar ?? hariLokal(), posisi: { hari, pelajaran, tahap, diubah: Date.now() } })); }, [hari, pelajaran, tahap]);
}
function Kepala({ judul, hari, tahap, onTahap, lulus }: { judul: string; hari: number; tahap?: Tahap; onTahap?: (t: Tahap) => void; lulus?: (t: Tahap) => boolean }) {
  useEffect(() => { document.title = `${judul} · Hari ${hari}`; }, [judul, hari]);
  return (
    <header className="kepala-kelas">
      <a className="tombol polos tombol-ikon" href={taut(tersedia('beranda') ? 'beranda' : 'peta')} aria-label="Keluar ke beranda" title="Keluar ke beranda"><Ikon nama="kiri" /></a>
      <p className="judul-kelas"><span>Hari {hari}</span> {judul}</p>
      {tahap && <nav aria-label="Tahap pelajaran" className="tahap"><ol>{TAHAP.filter((t) => t !== 'selesai').map((t) => <li key={t}><button type="button" aria-current={t === tahap ? 'step' : undefined} className={lulus?.(t) ? 'lulus' : ''} onClick={() => onTahap?.(t)} title={NAMA_TAHAP[t]}><i />{NAMA_TAHAP[t]}{lulus?.(t) && <span className="khusus-pembaca">, selesai</span>}</button></li>)}</ol></nav>}
      <StatusSimpan />
    </header>
  );
}
function SatuPelajaran({ hari, pel, tahap: diminta }: { hari: Hari; pel: Pelajaran; tahap: Tahap | null }) {
  const p = useProfil().posisi, tahap: Tahap = diminta ?? (p?.pelajaran === pel.id && tahapSah(p.tahap) ? p.tahap : 'jelas'), k = rangkum(usePercobaan()), alat = alatHari(hari.hari); useCatatPosisi(hari.hari, pel.id, tahap);
  const ke = (t: Tahap): void => pergi(`/kelas/${pel.id}/${t}`), lulus = (t: Tahap): boolean => (t === 'kuis' ? pel.kuis.every((q) => k.dicoba.has(q.id)) : (t === 'jelas' || t === 'demo') ? TAHAP.indexOf(tahap) > TAHAP.indexOf(t) : k.lulus.has(`${pel.id}-${t}`));
  const penjelasan = <Penjelasan pel={pel} />;
  const isi = (): React.ReactNode => {
    switch (tahap) {
      case 'jelas': return <Jelas pel={pel} alat={alat} onLanjut={() => ke('demo')} />;
      case 'demo': return <Demo demo={pel.demo} teksSelesai="Sekarang giliranku" onSelesai={() => ke('a')} />;
      case 'kuis': return <Kuis soal={pel.kuis} onSelesai={() => ke('selesai')} />;
      case 'selesai': return <Selesai hari={hari} pel={pel} />;
      default: { const i = { a: 0, b: 1, c: 2 }[tahap], t = pel.tugas[i as 0 | 1 | 2]; return <LembarTugas key={t.id} tugas={t} alat={alat} penjelasan={penjelasan} demo={pel.demo} onLanjut={() => ke(TAHAP[TAHAP.indexOf(tahap) + 1]!)} />; }
    }
  };
  return <div className="kelas"><Kepala judul={pel.judul} hari={hari.hari} tahap={tahap} onTahap={ke} lulus={lulus} />{isi()}</div>;
}
function Penjelasan({ pel, masalah }: { pel: Pelajaran; masalah?: boolean }) {
  return <div className="tumpuk rapat bacaan">{masalah && <h1 className="kalimat"><Teks sebaris>{pel.masalah}</Teks></h1>}{pel.jelas.map((t, i) => <Teks key={i}>{t}</Teks>)}{pel.istilah.length > 0 && <dl className="istilah">{pel.istilah.map((x) => <div key={x.istilah}><dt>{x.istilah}</dt><dd><Teks sebaris>{x.arti}</Teks>. <span className="redup"><Teks sebaris>{x.letak}</Teks>.</span></dd></div>)}</dl>}{pel.diExcel && <details><summary>Di Excel asli</summary><Teks>{pel.diExcel}</Teks></details>}</div>;
}
/** Penjelasan ditemani lembar contoh yang bebas disentuh sejak layar pertama. */
function Jelas({ pel, alat, onLanjut }: { pel: Pelajaran; alat: ReturnType<typeof alatHari>; onLanjut: () => void }) {
  const r = useRegional(), c = useMemo(() => new KendaliGrid(new Sesi(pel.demo.buku, { regional: r })), [pel, r]);
  return <Bingkai laci={[]} perintah={<Penjelasan pel={pel} masalah />} grid={<RuangKerja kendali={c} alat={alat} label="Lembar contoh" />} aksi={<div className="deret kanan"><p className="kecil redup catatan-aksi">Lembar contoh, bebas dicoba.</p><Tombol rupa="utama" onClick={onLanjut}>Lihat contoh</Tombol></div>} />;
}
const TUJUAN: [NonNullable<Pengaturan['tujuan']>, string][] = [['sekolah', 'Sekolah'], ['admin', 'Kerja admin'], ['usaha', 'Usaha sendiri'], ['analisis', 'Analisis data']];
function Selesai({ hari, pel }: { hari: Hari; pel: Pelajaran }) {
  const coba = usePercobaan(), profil = useProfil(), n = hari.pelajaran.find((x) => x.urut === pel.urut + 1) ?? null;
  const baris = pel.tugas.map((t) => { const x = coba.filter((y) => y.tugas === t.id && y.lulus).at(-1); return { t, ket: !x ? 'Belum dikerjakan' : x.hint === 0 ? 'Mandiri' : `Dengan ${x.hint} petunjuk` }; }), belum = baris.find((b) => b.ket === 'Belum dikerjakan');
  return (
    <div className="halaman selesai"><div className="tumpuk rapat"><h1>{belum ? 'Hampir selesai' : 'Pelajaran selesai'}</h1><p>{belum ? 'Masih ada tugas yang bisa dikerjakan. Boleh sekarang, boleh nanti.' : <>Kamu sudah bisa: <Teks sebaris>{pel.tujuan.charAt(0).toLowerCase() + pel.tujuan.slice(1)}</Teks>.</>}</p></div>
      <ul className="daftar-hasil">{baris.map((b, i) => <li key={b.t.id}><a href={taut('kelas', pel.id, 'abc'[i]!)}><span>{b.t.judul}</span><small>{b.ket}</small></a></li>)}</ul>
      <div className="deret"><TombolTaut rupa="utama" besar ke={n ? `/kelas/${n.id}` : `/kelas/${hari.bukti.id}`}>{n ? `Lanjut: ${n.judul}` : 'Lanjut: bukti mandiri'}</TombolTaut><TombolTaut ke="/">Berhenti dulu</TombolTaut></div>
      {profil.pengaturan.tujuan === null && <fieldset className="tujuan"><legend>Kamu belajar untuk apa? Boleh dilewati.</legend><div className="deret">{TUJUAN.map(([t, nama]) => <Tombol key={t} onClick={() => void simpanan.ubahProfil((p) => ({ ...p, pengaturan: { ...p.pengaturan, tujuan: t } }))}>{nama}</Tombol>)}</div></fieldset>}
    </div>
  );
}
function Bukti({ hari, tahap }: { hari: Hari; tahap: 'a' | 'selesai' }) {
  const t = hari.bukti; useCatatPosisi(hari.hari, t.id, tahap); const besok = hari.hari + 1, ada = hariTersedia().includes(besok);
  return (
    <div className="kelas"><Kepala judul="Bukti mandiri" hari={hari.hari} />
      {tahap === 'a' ? <LembarTugas tugas={t} alat={alatHari(hari.hari)} onLanjut={() => pergi(`/kelas/${t.id}/selesai`)} teksLanjut="Tutup hari ini" />
        : <div className="halaman selesai"><div className="tumpuk rapat"><h1>Hari {hari.hari} selesai</h1><p>Sebelum pergi, jawab dalam hati:</p></div><ul className="refleksi">{hari.refleksi.map((x) => <li key={x}><Teks sebaris>{x}</Teks></li>)}</ul><div className="deret">{hari.proyek && <TombolTaut rupa="utama" besar ke={`/proyek/${hari.hari}`}>Proyek · {hari.proyek.judul}</TombolTaut>}
            {hari.hari === 29 && <TombolTaut rupa="utama" ke="/latihan/simulasi">Pilih simulasi</TombolTaut>}
            {hari.hari === 30 && <TombolTaut rupa="utama" ke="/ujian">Buka ujian akhir</TombolTaut>}
            {ada && <TombolTaut rupa={hari.proyek || hari.hari === 29 ? 'biasa' : 'utama'} besar ke={`/kelas/${idPelajaran(besok, 1)}`}>Mulai hari {besok}</TombolTaut>}<TombolTaut ke="/">Ke beranda</TombolTaut></div></div>}
    </div>
  );
}
