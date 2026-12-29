import { useRef, useState } from 'react';
import type { Pengaturan as IsiPengaturan } from '@/kontrak/progres';
import { Judul, Pesan, Tombol } from '../komponen/dasar';
import { StatusSimpan } from '../komponen/StatusSimpan';
import { hariLokal, simpanan, usePengaturan } from '../simpan';
import '../gaya/halaman.css';

export default function Pengaturan() {
  const p = usePengaturan(), [pesan, setPesan] = useState<{ jenis: 'info' | 'sukses' | 'bahaya'; teks: string } | null>(null), [yakin, setYakin] = useState(false), berkas = useRef<HTMLInputElement>(null);
  const ubah = <K extends keyof IsiPengaturan>(k: K, v: IsiPengaturan[K]): void => { void simpanan.ubahProfil((x) => ({ ...x, pengaturan: { ...x.pengaturan, [k]: v } })); };
  async function ekspor(): Promise<void> {
    try {
      const teks = await simpanan.ekspor();
      const url = URL.createObjectURL(new Blob([teks], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = `excel30-cadangan-${hariLokal()}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setPesan({ jenis: 'sukses', teks: 'Cadangan diunduh. Simpan berkasnya di tempat aman.' });
    } catch { setPesan({ jenis: 'bahaya', teks: 'Cadangan gagal dibuat. Coba lagi.' }); }
  }
  async function pulihkan(f: File): Promise<void> {
    if (f.size > 5_000_000) return setPesan({ jenis: 'bahaya', teks: 'Berkas cadangan terlalu besar.' });
    const h = await simpanan.pulihkan(await f.text());
    setPesan(h.ok ? { jenis: 'sukses', teks: h.ringkas } : { jenis: 'bahaya', teks: h.pesan });
  }
  async function hapus(): Promise<void> {
    await simpanan.hapusSemua(); setYakin(false);
    setPesan({ jenis: 'sukses', teks: 'Semua data belajar di perangkat ini sudah dihapus.' });
  }
  return <div className="halaman">
    <Judul keterangan="Berlaku di perangkat ini saja. Perubahan langsung tersimpan." aksi={<StatusSimpan />}>Pengaturan</Judul>
    {pesan && <Pesan jenis={pesan.jenis} umumkan>{pesan.teks}</Pesan>}
    <section className="tumpuk panel">
      <h2>Tampilan</h2>
      <label className="medan">Tema<select value={p.tema} onChange={(e) => ubah('tema', e.target.value as IsiPengaturan['tema'])}><option value="sistem">Ikuti perangkat</option><option value="terang">Terang</option><option value="gelap">Gelap</option></select></label>
      <label className="medan">Ukuran teks<select value={p.ukuranTeks} onChange={(e) => ubah('ukuranTeks', Number(e.target.value) as IsiPengaturan['ukuranTeks'])}><option value={100}>Biasa</option><option value={112}>Besar</option><option value={125}>Sangat besar</option></select></label>
      <label className="pilihan"><input type="checkbox" checked={p.gerakRingan} onChange={(e) => ubah('gerakRingan', e.target.checked)} />Kurangi animasi</label>
    </section>
    <section className="tumpuk panel">
      <h2>Lembar kerja</h2>
      <label className="medan">Format angka dan rumus<select value={p.regional} onChange={(e) => ubah('regional', e.target.value as IsiPengaturan['regional'])}><option value="id">Indonesia (1.000,50 dan titik koma)</option><option value="en">Inggris (1,000.50 dan koma)</option></select></label>
      <p className="kecil redup">Rumus tetap disimpan dalam bentuk baku. Format ini hanya mengubah cara menampilkan dan mengetik.</p>
    </section>
    <section className="tumpuk panel">
      <h2>Cadangan data</h2>
      <p>Unduh seluruh profil, catatan latihan, dan lembar kerja sebagai satu berkas JSON. Pulihkan di perangkat lain lewat berkas yang sama.</p>
      <div className="deret">
        <Tombol onClick={() => void ekspor()}>Unduh cadangan</Tombol>
        <Tombol onClick={() => berkas.current?.click()}>Pulihkan dari berkas</Tombol>
        <input ref={berkas} type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void pulihkan(f); }} />
      </div>
      <p className="kecil redup">Pemulihan mengganti data saat ini. Salinan otomatis dibuat sebelum penggantian.</p>
    </section>
    <section className="tumpuk panel">
      <h2>Hapus data</h2>
      <p>Menghapus profil, catatan latihan, dan lembar kerja di browser ini. Cadangan yang sudah diunduh tidak terpengaruh.</p>
      {yakin ? <div className="deret"><Tombol rupa="utama" onClick={() => setYakin(false)}>Batal</Tombol><Tombol rupa="bahaya" onClick={() => void hapus()}>Ya, hapus semuanya</Tombol></div>
        : <div><Tombol rupa="bahaya" onClick={() => setYakin(true)}>Hapus semua data</Tombol></div>}
    </section>
  </div>;
}
