import { hariTersedia, PETA } from '@/konten/indeks';
import { Ikon, Judul } from '../komponen/dasar';
import { buktiLulus, idPelajaran, rangkum, statusPelajaran, type StatusPelajaran } from '../kemajuan';
import { taut } from '../rute';
import { usePercobaan, useProfil } from '../simpan';
import '../gaya/halaman.css';

const KATA: Record<StatusPelajaran, string> = { belum: 'Belum dimulai', berjalan: 'Sedang dikerjakan', selesai: 'Selesai' };
export default function Peta() {
  const k = rangkum(usePercobaan()), posisi = useProfil().posisi, ada = new Set(hariTersedia()), kini = posisi?.hari ?? 1;
  const total = PETA.reduce((n, h) => n + h.topik.filter((_, i) => statusPelajaran(idPelajaran(h.hari, i + 1), k) === 'selesai').length, 0);
  const Tanda = ({ s }: { s: StatusPelajaran }) => <span className={`tanda ${s}`}>{s === 'selesai' && <Ikon nama="centang" />}<span className="khusus-pembaca">{KATA[s]}</span></span>;
  return (
    <div className="halaman"><Judul keterangan={`${total} dari 150 pelajaran selesai. Semua hari terbuka; urutannya hanya saran.`}>Peta 30 hari</Judul>
      <ol className="peta">{PETA.map((h) => {
        const st = h.topik.map((_, i) => statusPelajaran(idPelajaran(h.hari, i + 1), k)), n = st.filter((x) => x === 'selesai').length, b = buktiLulus(h.hari, k);
        return <li key={h.hari}>{ada.has(h.hari)
          ? <details open={h.hari === kini}><summary><span className="nomor">{h.hari}</span><span className="nama">{h.kasus}{h.mode !== 'latihan' && <small> {h.mode === 'proyek' ? 'Proyek' : 'Ujian'}</small>}</span><span className="redup kecil">{n + (b ? 1 : 0)}/6</span><Ikon nama="bawah" /></summary>
            <ul>{h.topik.map((t, i) => <li key={t}><a href={taut('kelas', idPelajaran(h.hari, i + 1))}><Tanda s={st[i]!} /><span>{t}</span>{st[i] === 'berjalan' && <small>Sedang dikerjakan</small>}</a></li>)}<li><a href={taut('kelas', `h${String(h.hari).padStart(2, '0')}-bukti`)}><Tanda s={b ? 'selesai' : 'belum'} /><span>Bukti mandiri</span></a></li>
              {h.mode === 'proyek' && <li><a href={taut('proyek', String(h.hari))}><Ikon nama="proyek" />Buka proyek</a></li>}
              {h.hari === 30 && <li><a href={taut('ujian')}><Ikon nama="ujian" />Ujian akhir</a></li>}
            </ul></details>
          : <div className="belum-ada"><span className="nomor">{h.hari}</span><span className="nama">{h.kasus}</span><span className="kecil redup">Sedang disusun</span></div>}</li>;
      })}</ol></div>
  );
}
