import { useState } from 'react';
import { bacaCSV, tulisCSV, type Pemisah } from '@/inti/csv';
import { Dialog, Tombol } from '../komponen/dasar';
import type { KendaliGrid } from './kendali';

export function DialogBerkas({ c }: { c: KendaliGrid }) {
  const [file, pilih] = useState<File>(), [pemisah, pisah] = useState<Pemisah>(','), [teks, setTeks] = useState(false);
  const [galat, pesan] = useState(''), [sibuk, tunggu] = useState(false), [lokal, setLokal] = useState(false);
  const xlsx = file?.name.toLowerCase().endsWith('.xlsx');
  const tutup = (): void => { if (!sibuk) c.bukaDialog(null); };
  const kerjakan = async (f: () => Promise<void>): Promise<void> => {
    pesan(''); tunggu(true);
    try { await f(); }
    catch (e) { pesan(e instanceof Error ? e.message : 'Periksa kembali berkas yang dipilih.'); }
    finally { tunggu(false); }
  };
  const impor = async (): Promise<void> => {
    if (!file) return;
    if (file.size > 15000000) throw new Error('Pilih berkas berukuran paling besar 15 MB.');
    const h = xlsx
      ? c.jalankan({ t: 'imporBuku', buku: (await import('@/inti/xlsx')).bacaXLSX(new Uint8Array(await file.arrayBuffer())) })
      : c.jalankan({ t: 'isiBanyak', di: c.sesi.pilihan.di, baris: bacaCSV(await file.text(), pemisah, teks), lokal });
    if (!h.ok) throw new Error(h.pesan);
    c.bukaDialog(null);
    c.info('Berkas dimuat. Tekan Batalkan untuk mengembalikan isi sebelumnya.');
  };
  const unduh = async (excel: boolean): Promise<void> => {
    const blob = excel
      ? new Blob([new Uint8Array((await import('@/inti/xlsx')).tulisXLSX(c.sesi.keBuku()))], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      : new Blob([tulisCSV(c.l, pemisah)], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = excel ? 'Excel30.xlsx' : c.l.nama + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  };
  return <Dialog buka judul="Impor dan ekspor" onTutup={tutup}><div className="tumpuk">
    <p>CSV memuat nilai pada lembar aktif. XLSX membawa semua lembar, rumus, dan format dasar. Hasil pivot menjadi sel biasa. Grafik, saringan, dan aturan tidak ikut.</p>
    <label className="medan">Pemisah CSV<select value={pemisah} onChange={(e) => pisah(e.target.value as Pemisah)}><option value=",">Koma</option><option value=";">Titik koma</option><option value={'\t'}>Tab</option></select></label>
    <div className="deret"><Tombol disabled={sibuk} onClick={() => void kerjakan(() => unduh(false))}>Unduh CSV</Tombol><Tombol disabled={sibuk} onClick={() => void kerjakan(() => unduh(true))}>Unduh XLSX</Tombol></div>
    <label className="medan">Buka CSV atau XLSX dari perangkat<input type="file" accept=".csv,.tsv,.xlsx" disabled={sibuk} onChange={(e) => { pilih(e.target.files?.[0]); pesan(''); }} /></label>
    {file && (xlsx ? <p>Impor XLSX akan mengganti semua lembar di buku ini. Batalkan segera bila ingin mengembalikannya.</p> :
      <><p>CSV akan ditulis mulai dari {c.sesi.pilihan.di} dan menggantikan isi sel yang terkena.</p>
      <label className="pilihan"><input type="checkbox" checked={teks} onChange={(e) => setTeks(e.target.checked)} />Simpan semua kolom sebagai teks</label>
      {!teks && <label className="pilihan"><input type="checkbox" checked={lokal} onChange={(e) => setLokal(e.target.checked)} />Gunakan desimal {c.sesi.regional.desimal === ',' ? 'koma' : 'titik'} sesuai pengaturan</label>}</>)}
    {galat && <p className="teks-bahaya" role="alert">{galat}</p>}
    <div className="dialog-aksi"><Tombol disabled={sibuk} onClick={tutup}>Tutup</Tombol><Tombol rupa="utama" disabled={!file || sibuk} onClick={() => void kerjakan(impor)}>{sibuk ? 'Memproses…' : xlsx ? 'Ganti buku dengan XLSX' : 'Impor CSV'}</Tombol></div>
  </div></Dialog>;
}
