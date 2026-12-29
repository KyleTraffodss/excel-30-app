import { useState, type FormEvent } from 'react';
import type { Pengaturan } from '@/kontrak/progres';
import { Ikon, Judul, Pesan, Tombol, TombolTaut } from '../komponen/dasar';
import { StatusSimpan } from '../komponen/StatusSimpan';
import { statistik } from '../analitik';
import { simpanan, usePercobaan, useProfil } from '../simpan';
import '../gaya/halaman.css';

const TUJUAN: [NonNullable<Pengaturan['tujuan']>, string][] = [['sekolah', 'Tugas sekolah'], ['admin', 'Pekerjaan administrasi'], ['usaha', 'Usaha sendiri'], ['analisis', 'Analisis data']];

export default function Profil() {
  const profil = useProfil(), coba = usePercobaan(), s = statistik(coba);
  const [nama, setNama] = useState(profil.nama), [tujuan, setTujuan] = useState<Pengaturan['tujuan']>(profil.pengaturan.tujuan), [pesan, setPesan] = useState('');
  async function simpan(e: FormEvent): Promise<void> {
    e.preventDefault();
    await simpanan.ubahProfil((p) => ({ ...p, nama: nama.trim().slice(0, 60), pengaturan: { ...p.pengaturan, tujuan } }));
    setPesan('Profil tersimpan di perangkat ini.');
  }
  return <div className="halaman">
    <Judul keterangan="Tanpa akun dan tanpa mengunggah data. Semua tersimpan di browser ini.">Profil</Judul>
    {pesan && <Pesan jenis="sukses" umumkan>{pesan}</Pesan>}
    <form className="tumpuk panel" onSubmit={(e) => void simpan(e)}>
      <label className="medan">Nama panggilan<input value={nama} maxLength={60} onChange={(e) => setNama(e.target.value)} placeholder="Misalnya Wati" /></label>
      <label className="medan">Tujuan belajar<select value={tujuan ?? ''} onChange={(e) => setTujuan((e.target.value || null) as Pengaturan['tujuan'])}>
        <option value="">Belum ditentukan</option>{TUJUAN.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <div className="deret"><Tombol type="submit" rupa="utama">Simpan profil</Tombol><StatusSimpan /></div>
    </form>
    <section className="kartu-angka">
      <div><strong>{s.hariSelesai}/30</strong><span>hari tuntas</span></div>
      <div><strong>{s.lulus}</strong><span>latihan lulus</span></div>
      <div><strong>{s.menit}</strong><span>menit aktif</span></div>
    </section>
    <ul className="daftar-taut">
      <li><a href="#/pengaturan"><span>Pengaturan tampilan dan cadangan</span><Ikon nama="kanan" /></a></li>
      <li><a href="#/analitik"><span>Analitik belajar</span><Ikon nama="kanan" /></a></li>
      <li><a href="#/pencapaian"><span>Pencapaian</span><Ikon nama="kanan" /></a></li>
    </ul>
    <div className="deret"><TombolTaut ke="/pengaturan">Buka pengaturan</TombolTaut></div>
  </div>;
}
